"""Suaviza as normais de personagens GLB gerados por IA (Tripo/Meshy) SEM reexportar.

Problema (auditoria 29/11/2026): as malhas chegam "picadas" pelas costuras de UV (~2 vértices por
triângulo) e ~50 % dos cantos usam a normal da própria face → visual facetado, triângulos aparentes.

O que faz: reescreve SÓ o buffer NORMAL de cada primitiva dentro do GLB. Vértices na mesma posição
são agrupados e a normal é a média (ponderada por área) das faces vizinhas cuja direção difere menos
que `--angulo` graus da face do próprio vértice (equivalente ao "auto smooth" do Blender). Ossos,
pesos, animações, UVs, texturas, nomes e tamanho do arquivo ficam idênticos.

Uso: python3 tools/modelos/suavizar_normais.py entrada.glb saida.glb [--angulo 60]
"""
import json, struct, sys
import numpy as np

COMP = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

def ler_glb(caminho):
    b = bytearray(open(caminho, 'rb').read())
    assert b[:4] == b'glTF', 'não é GLB'
    jl = struct.unpack_from('<I', b, 12)[0]
    j = json.loads(b[20:20 + jl])
    bin_ofs = 20 + jl + 8
    return b, j, bin_ofs

def visao(b, j, bin_ofs, ai):
    """Retorna (array numpy cópia, função de escrita) para o accessor ai."""
    a = j['accessors'][ai]; bv = j['bufferViews'][a['bufferView']]
    dt = np.dtype(COMP[a['componentType']]); nc = NCOMP[a['type']]; n = a['count']
    ofs = bin_ofs + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = bv.get('byteStride') or dt.itemsize * nc
    raw = np.frombuffer(b, dtype=np.uint8, count=stride * (n - 1) + dt.itemsize * nc, offset=ofs)
    arr = np.lib.stride_tricks.as_strided(raw, shape=(n, stride), strides=(stride, 1))[:, :dt.itemsize * nc]
    val = arr.copy().view(dt).reshape(n, nc)
    def escrever(novo):
        dados = np.ascontiguousarray(novo.astype(dt)).view(np.uint8).reshape(n, dt.itemsize * nc)
        for i in range(n):  # stride genérico
            p = ofs + i * stride; b[p:p + dados.shape[1]] = dados[i].tobytes()
    def escrever_rapido(novo):
        if stride == dt.itemsize * nc:
            d = np.ascontiguousarray(novo.astype(dt)).tobytes(); b[ofs:ofs + len(d)] = d
        else: escrever(novo)
    return val, escrever_rapido

def normais_suaves(pos, tri, angulo):
    v0, v1, v2 = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)                     # comprimento = 2×área (peso por área)
    fu = fn / np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-12)
    # agrupar vértices pela posição (solda lógica, tolerância 1e-5 do tamanho do modelo)
    esc = np.ptp(pos, axis=0).max() or 1.0
    q = np.round(pos / (esc * 1e-5)).astype(np.int64)
    _, grupo = np.unique(q, axis=0, return_inverse=True); grupo = grupo.ravel()
    ng = grupo.max() + 1
    # pares (grupo, face) — cada canto de cada triângulo
    cg = grupo[tri.ravel()]; cf = np.repeat(np.arange(len(tri)), 3); cv = tri.ravel()
    # normal de referência por vértice: média unitária das faces que o usam diretamente
    ref = np.zeros_like(pos); np.add.at(ref, cv, fu[cf])
    ref /= np.maximum(np.linalg.norm(ref, axis=1, keepdims=True), 1e-12)
    # para cada vértice, somar faces do seu GRUPO cuja direção está dentro do limiar
    ordem = np.argsort(cg, kind='stable'); cg_s = cg[ordem]; cf_s = cf[ordem]
    ini = np.searchsorted(cg_s, np.arange(ng)); fim = np.searchsorted(cg_s, np.arange(ng), side='right')
    cos_lim = np.cos(np.radians(angulo))
    out = ref.copy()
    gv = grupo  # grupo de cada vértice
    cont = fim - ini
    # vetorizado por "tamanho de grupo" para não fazer laço Python por vértice
    idx_v = np.arange(len(pos))
    k_max = cont.max() if ng else 0
    acc = np.zeros_like(pos)
    for k in range(k_max):
        tem = cont[gv] > k
        vs = idx_v[tem]; f = cf_s[ini[gv[vs]] + k]
        ok = (fu[f] * ref[vs]).sum(1) >= cos_lim
        np.add.at(acc, vs[ok], fn[f[ok]])
    usados = np.linalg.norm(acc, axis=1) > 1e-12
    out[usados] = acc[usados] / np.linalg.norm(acc[usados], axis=1, keepdims=True)
    return out.astype(np.float32)

def processar(entrada, saida, angulo=60.0):
    b, j, bin_ofs = ler_glb(entrada)
    rel = []
    for m in j['meshes']:
        for p in m['primitives']:
            at = p['attributes']
            if 'NORMAL' not in at or 'POSITION' not in at or p.get('mode', 4) != 4: continue
            pos, _ = visao(b, j, bin_ofs, at['POSITION']); pos = pos.astype(np.float64)
            nor, escreve = visao(b, j, bin_ofs, at['NORMAL'])
            if 'indices' in p: tri = visao(b, j, bin_ofs, p['indices'])[0].reshape(-1, 3).astype(np.int64)
            else: tri = np.arange(len(pos)).reshape(-1, 3)
            novo = normais_suaves(pos, tri, angulo)
            mudou = float(np.mean(np.degrees(np.arccos(np.clip((novo * nor).sum(1), -1, 1)))))
            escreve(novo); rel.append({'mesh': m.get('name'), 'verts': len(pos), 'tris': len(tri), 'desvio_medio_graus': round(mudou, 2)})
    open(saida, 'wb').write(bytes(b))
    return rel

if __name__ == '__main__':
    a = sys.argv[1:]; ang = float(a[a.index('--angulo') + 1]) if '--angulo' in a else 60.0
    print(json.dumps(processar(a[0], a[1], ang), ensure_ascii=False))
