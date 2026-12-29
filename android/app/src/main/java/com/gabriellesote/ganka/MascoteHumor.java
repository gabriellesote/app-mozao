// android/app/src/main/java/com/gabriellesote/ganka/MascoteHumor.java
// O bichinho do par com a cara do humor dele. Usa o mesmo desenho do app, com o dobro de pontos,
// pra caber sobrancelha, boca e o que aparece em volta (lágrima, coração, raio…).
// Aqui é só conta, sem nada do Android: quem transforma em imagem é o HumorWidget.
package com.gabriellesote.ganka;

import java.util.HashMap;
import java.util.Map;

final class MascoteHumor {

    static final class Desenho {

        final int w, h;
        final int[] px; // 0 = vazio

        Desenho(int w, int h) {
            this.w = w;
            this.h = h;
            px = new int[w * h];
        }
    }

    private static final int LADO = 4, TOPO = 6; // espaço em volta do bichinho, só quando tem algo pra pôr ali

    // ---------- olhos: 4 x 5, o da esquerda. O da direita é espelhado ----------
    private static final String[] ABERTO = { "....", "....", ".kk.", ".kk.", "...." };
    private static final String[] ALEGRE = { "....", "....", ".kk.", "k..k", "...." };
    private static final String[] FECHADO = { "....", "....", "....", "k..k", ".kk." };
    private static final String[] TRISTE = { "..kk", "kk..", "....", ".kk.", ".kk." };
    private static final String[] BRAVO = { "kk..", "..kk", "....", ".kk.", ".kk." };
    private static final String[] PIDAO = { "....", ".kk.", "kwkk", "kkkk", ".kk." };
    private static final String[] ARREGALADO = { "....", "kkkk", "kwwk", "kwkk", "kkkk" };
    private static final String[] CAIDO = { "....", "....", "kkkk", ".kk.", "...." };
    private static final String[] CORACAO = { "....", "r..r", "rrrr", "rrrr", ".rr." };
    private static final String[] XIS = { "....", "k..k", ".kk.", ".kk.", "k..k" };

    // ---------- bocas: 6 x 2, no meio, embaixo do nariz ----------
    private static final String[] SORRISO = { "k....k", ".kkkk." };
    private static final String[] SORRISINHO = { ".k..k.", "..kk.." };
    private static final String[] RISADA = { "kkkkkk", ".krrk." };
    private static final String[] PRA_BAIXO = { ".kkkk.", "k....k" };
    private static final String[] BEICINHO = { "..kk..", ".k..k." };
    private static final String[] RETA = { "......", ".kkkk." };
    private static final String[] TORTA = { "....kk", ".kkk.." };
    private static final String[] ONDA = { "k.kk.k", ".k..k." };
    private static final String[] DENTES = { "kwkwkw", "wkwkwk" };
    private static final String[] BOCEJO = { "..kk..", "..kk.." };
    private static final String[] GRITO = { ".kkkk.", ".krrk." };

    // ---------- em volta ----------
    private static final String[] CORACAOZAO = { ".pp.pp.", "pwppppp", "ppppppp", ".ppppp.", "..ppp..", "...p..." };
    private static final String[] CORACAOZINHO = { "pp.pp", "ppppp", ".ppp.", "..p.." };
    private static final String[] ESTRELA = { "..o..", "..o..", "ooyoo", "..o..", "..o.." };
    private static final String[] RAIO = { "...ooo", "..oyo.", ".oyyoo", "ooyyo.", "..yo..", ".oo...", ".o...." };
    private static final String[] VEIA = { ".e..e.", "ee..ee", "......", "ee..ee", ".e..e." };
    private static final String[] GOTA = { "..B..", ".BBB.", "BbbBB", "BbBBB", ".BBB." };
    private static final String[] SONO = { "VVVV...", "..V....", ".V.....", "VVVV...", "....VVV", ".....V.", "....VVV" };
    private static final String[] NUVEM = { "..vvv..", ".vvvvv.", "vvvvvvv", "VVVVVVV", ".......", "B..B..B", ".B..B.." };
    private static final String[] PERGUNTA = { ".VVV.", "V...V", "...V.", "..V..", ".....", "..V.." };
    private static final String[] PONTINHOS = { "VV.VV.VV", "VV.VV.VV" };
    private static final String[] ESPIRAL = { ".VVVVV.", "V.....V", "V.VVV.V", "V.V.V.V", "V.VVV.V", "V.....V", ".VVVV.." };
    private static final String[] PILHA = { "kkkkkk.", "kp...k.", "kp...kk", "kp...k.", "kkkkkk." };

    private static final class Cara {

        final String[] olhoE, olhoD, boca, direita, esquerda;
        final int lagrimas; // 1 = só de um lado, 2 = dos dois

        Cara(String[] olhoE, String[] olhoD, String[] boca, String[] direita, String[] esquerda, int lagrimas) {
            this.olhoE = olhoE;
            this.olhoD = olhoD;
            this.boca = boca;
            this.direita = direita;
            this.esquerda = esquerda;
            this.lagrimas = lagrimas;
        }
    }

    private static final Map<String, Cara> CARAS = new HashMap<>();

    private static void cara(String humor, String[] olhos, String[] boca, String[] direita, String[] esquerda, int lagrimas) {
        CARAS.put(humor, new Cara(olhos, olhos, boca, direita, esquerda, lagrimas));
    }

    static {
        cara("feliz", ALEGRE, SORRISO, null, null, 0);
        cara("calma", FECHADO, SORRISINHO, null, null, 0);
        cara("alegre", ALEGRE, RISADA, ESTRELA, ESTRELA, 0);
        cara("energética", ABERTO, RISADA, RAIO, null, 0);
        cara("apaixonada", CORACAO, SORRISO, CORACAOZAO, null, 0);
        cara("orgulhosa", FECHADO, SORRISO, ESTRELA, null, 0);
        cara("manhosa", PIDAO, BEICINHO, null, null, 0);
        cara("carente", PIDAO, PRA_BAIXO, CORACAOZINHO, null, 0);
        cara("com saudade", TRISTE, RETA, CORACAOZAO, null, 0);
        cara("sensível", PIDAO, ONDA, null, null, 1);
        cara("ciumenta", BRAVO, TORTA, CORACAOZINHO, null, 0);
        cara("preguiçosa", FECHADO, BOCEJO, SONO, null, 0);
        cara("triste", TRISTE, PRA_BAIXO, null, null, 2);
        cara("ansiosa", ARREGALADO, ONDA, GOTA, null, 0);
        cara("irritada", BRAVO, PRA_BAIXO, VEIA, null, 0);
        cara("desanimada", CAIDO, PRA_BAIXO, null, null, 0);
        cara("estressada", BRAVO, DENTES, VEIA, GOTA, 0);
        cara("surtada", XIS, GRITO, ESPIRAL, null, 0);
        cara("compulsiva", ARREGALADO, DENTES, null, null, 0);
        cara("pouca energia", CAIDO, RETA, PILHA, null, 0);
        cara("apática", CAIDO, RETA, null, null, 0);
        cara("entediada", CAIDO, TORTA, PONTINHOS, null, 0);
        cara("com medo", ARREGALADO, PRA_BAIXO, GOTA, GOTA, 0);
        cara("muito autocrítica", TRISTE, RETA, NUVEM, null, 0);
        CARAS.put("mudanças de humor", new Cara(ALEGRE, TRISTE, ONDA, NUVEM, ESTRELA, 0));
        CARAS.put("confusa", new Cara(ARREGALADO, ABERTO, TORTA, PERGUNTA, null, 0));
    }

    static boolean temCara(String humor) {
        return CARAS.containsKey(humor);
    }

    // onde fica o rosto de cada bichinho no desenho original
    private static final class Rosto {

        final int olhoX, olhoY, nariz;

        Rosto(int olhoX, int olhoY, int nariz) {
            this.olhoX = olhoX;
            this.olhoY = olhoY;
            this.nariz = nariz;
        }
    }

    private static final Map<String, Rosto> ROSTOS = new HashMap<>();

    static {
        ROSTOS.put("coelho", new Rosto(2, 5, 6));
        ROSTOS.put("urso", new Rosto(2, 4, 6));
        ROSTOS.put("gato", new Rosto(2, 5, 6));
        ROSTOS.put("cachorro", new Rosto(4, 3, 5));
        ROSTOS.put("raposa", new Rosto(2, 4, 6));
        ROSTOS.put("coala", new Rosto(4, 4, 6));
        ROSTOS.put("panda", new Rosto(2, 4, 6));
    }

    // humor: no feminino, como em DesenhosWidget.HUMOR_F. null = ainda não marcou nada hoje (a carinha de sempre)
    static Desenho desenhar(String bicho, String cor, String humor, String paleta) {
        if (!ROSTOS.containsKey(bicho)) bicho = "coelho";
        String[] pelo = DesenhosWidget.CORES.get(DesenhosWidget.CORES.containsKey(cor) ? cor : "branco");
        String[] tema = tema(paleta);
        String[] base = DesenhosWidget.BICHOS.get(bicho);
        int bw = base[0].length() * 2, bh = base.length * 2;
        char[][] g = new char[bh][bw];
        for (int y = 0; y < bh; y++) for (int x = 0; x < bw; x++) g[y][x] = base[y / 2].charAt(x / 2);

        Cara c = humor == null ? null : CARAS.get(humor);
        if (c != null) expressao(g, bicho, ROSTOS.get(bicho), c);

        boolean volta = c != null && (c.direita != null || c.esquerda != null);
        int lado = volta ? LADO : 0, topo = volta ? TOPO : 0;
        Desenho d = new Desenho(bw + lado * 2, bh + topo);
        for (int y = 0; y < bh; y++) for (int x = 0; x < bw; x++) d.px[(y + topo) * d.w + x + lado] = tinta(g[y][x], pelo, tema);
        if (volta) {
            if (c.direita != null) carimbo(d, c.direita, d.w - c.direita[0].length(), 0, tema);
            if (c.esquerda != null) carimbo(d, c.esquerda, 0, 0, tema);
        }
        return d;
    }

    private static void expressao(char[][] g, String bicho, Rosto r, Cara c) {
        int bw = g[0].length, meio = bw / 2, oy;
        boolean panda = bicho.equals("panda");
        if (panda) {
            // a mancha cresce até caber o olho inteiro, que é desenhado em cima dela, clarinho
            oy = r.olhoY * 2 - 1;
            for (int y = 0; y < 6; y++) for (int x = 0; x < 6; x++) if ((x > 0 && x < 5) || (y > 0 && y < 5)) g[oy + y][3 + x] = g[oy + y][bw - 4 - x] = 'd';
        } else {
            oy = r.olhoY * 2 - 2;
            // apaga os olhos de sempre
            for (int y = r.olhoY * 2; y < r.olhoY * 2 + 2; y++) for (int x = r.olhoX * 2; x < r.olhoX * 2 + 2; x++) g[y][x] = g[y][bw - 1 - x] = 'f';
        }
        // a raposa tem o nariz na pontinha do queixo: sobe um pouco pra sobrar lugar pra boca
        if (bicho.equals("raposa")) {
            for (int x = meio - 2; x < meio + 2; x++) {
                g[14][x] = g[15][x] = 'w';
                g[12][x] = 'k';
            }
        }
        // o nariz fica mais fino, senão encosta na boca
        int baixo = r.nariz * 2 + 1;
        char pele = bicho.equals("urso") || bicho.equals("cachorro") || bicho.equals("panda") || bicho.equals("raposa") ? 'w' : 'f';
        for (int x = meio - 2; x < meio + 2; x++) g[baixo][x] = pele;
        if (bicho.equals("cachorro") && c.boca != RISADA) for (int y = 14; y < 16; y++) for (int x = meio - 2; x < meio + 2; x++) g[y][x] = 'w'; // guarda a língua

        int ox = panda ? r.olhoX * 2 : r.olhoX * 2 - 1;
        for (int y = 0; y < 5; y++) {
            for (int x = 0; x < 4; x++) {
                olho(g, oy + y, ox + x, c.olhoE[y].charAt(x), panda);
                olho(g, oy + y, bw - 1 - ox - x, c.olhoD[y].charAt(x), panda);
            }
        }
        for (int y = 0; y < 2; y++) for (int x = 0; x < 6; x++) if (c.boca[y].charAt(x) != '.') g[baixo + 1 + y][meio - 3 + x] = c.boca[y].charAt(x);
        for (int i = 0; i < 3 && c.lagrimas > 0; i++) {
            int y = oy + 5 + i, x = ox + 1;
            g[y][x] = g[y][x + (i == 0 ? 0 : 1)] = i == 1 ? 'b' : 'B';
            if (c.lagrimas > 1) g[y][bw - 1 - x] = g[y][bw - 1 - x - (i == 0 ? 0 : 1)] = i == 1 ? 'b' : 'B';
        }
    }

    private static void olho(char[][] g, int y, int x, char t, boolean panda) {
        if (t == '.') return;
        // em cima da mancha escura do panda o traço é branco
        if (panda) t = t == 'k' ? 'w' : t == 'w' ? 'd' : t;
        g[y][x] = t;
    }

    private static void carimbo(Desenho d, String[] linhas, int x0, int y0, String[] tema) {
        for (int y = 0; y < linhas.length; y++) {
            for (int x = 0; x < linhas[y].length(); x++) {
                int c = tinta(linhas[y].charAt(x), null, tema), px = x0 + x, py = y0 + y;
                if (c != 0 && px >= 0 && px < d.w && py < d.h) d.px[py * d.w + px] = c;
            }
        }
    }

    // ---------- cores ----------
    static String[] tema(String paleta) {
        String[] t = DesenhosWidget.PALETAS.get(paleta);
        return t != null ? t : DesenhosWidget.PALETAS.get("rosa");
    }

    // um desenho qualquer do app (carinha do humor, envelope)
    static Desenho icone(String[] linhas, String paleta) {
        int w = 0;
        for (String l : linhas) w = Math.max(w, l.length());
        Desenho d = new Desenho(w, linhas.length);
        carimbo(d, linhas, 0, 0, tema(paleta));
        return d;
    }

    // pelo: { pelo, detalhe }, ou null fora do bichinho. A bochecha é sempre a mesma, como no app
    private static int tinta(char c, String[] pelo, String[] tema) {
        if (c == '.') return 0;
        if (pelo != null) {
            if (c == 'f') return cor(pelo[0]);
            if (c == 'd') return cor(pelo[1]);
            if (c == 'H') return cor("#F3A6BF");
        }
        switch (c) {
            case 'k':
                return cor(tema[0]);
            case 'm':
                return cor(tema[1]);
            case 'h':
                return cor(tema[7]);
            case 'H':
                return cor(tema[8]);
            default:
                String[] t = DesenhosWidget.TINTAS.get(String.valueOf(c));
                return t == null ? 0 : cor(t[0]);
        }
    }

    static int cor(String hex) {
        return 0xFF000000 | Integer.parseInt(hex.substring(1), 16);
    }
}
