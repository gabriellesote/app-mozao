// android/app/src/main/java/com/gabriellesote/ganka/DesenhosWidget.java
// Gerado por scripts/gera-widget.mjs a partir de src/. Não mude aqui: mude lá e rode o script.
package com.gabriellesote.ganka;

import java.util.HashMap;
import java.util.Map;

final class DesenhosWidget {

    private DesenhosWidget() {}

    // bichinhos: cada letra é uma cor, "." é vazio
    static final Map<String, String[]> BICHOS = new HashMap<>();
    static {
        BICHOS.put("coelho", new String[] { ".kk....kk.", "kfdk..kdfk", "kfdk..kdfk", "kffkkkkffk", "kffffffffk", "kfkffffkfk", "kHffkkffHk", "kffffffffk", ".kkkkkkkk." });
        BICHOS.put("urso", new String[] { "kkk....kkk", "kfdk..kdfk", "kkfkkkkfkk", ".kffffffk.", "kfkffffkfk", "kfffwwfffk", "kffwkkwffk", ".kffwwffk.", "..kkkkkk.." });
        BICHOS.put("gato", new String[] { "kk......kk", "kdk....kdk", "kfdkkkkdfk", "kffdffdffk", "kffffffffk", "kfkffffkfk", "kHffkkffHk", ".kffffffk.", "..kkkkkk.." });
        BICHOS.put("cachorro", new String[] { "..kkkkkkkk..", ".kddffffddk.", "kdddffffdddk", "kddfkffkfddk", "kddffffffddk", "kddfwkkwfddk", ".kkfwwwwfkk.", "...kwHHwk...", "....kkkk...." });
        BICHOS.put("raposa", new String[] { "kk......kk", "kdk....kdk", "kffkkkkffk", "kffffffffk", "kfkffffkfk", "kwwffffwwk", ".kwwffwwk.", "..kwkkwk..", "...kkkk..." });
        BICHOS.put("coala", new String[] { ".kkk....kkk.", "kffdkkkkdffk", "kfddffffddfk", "kfdffffffdfk", ".kkfkffkfkk.", "..kffkkffk..", "..kHfkkfHk..", "..kffffffk..", "...kkkkkk..." });
        BICHOS.put("panda", new String[] { ".kk....kk.", "kddk..kddk", "kddkkkkddk", ".kwwwwwwk.", "kwddwwddwk", "kwdwwwwdwk", "kwwwkkwwwk", ".kHwwwwHk.", "..kkkkkk.." });
    }

    // pelo e detalhe de cada cor de bichinho
    static final Map<String, String[]> CORES = new HashMap<>();
    static {
        CORES.put("branco", new String[] { "#FFFFFF", "#F3A6BF" });
        CORES.put("cinza", new String[] { "#CFCAD6", "#8E8796" });
        CORES.put("preto", new String[] { "#7D7688", "#554E60" });
        CORES.put("caramelo", new String[] { "#C99068", "#8E5C3C" });
        CORES.put("creme", new String[] { "#FFE3C2", "#E0A878" });
        CORES.put("laranja", new String[] { "#F7A55A", "#D8702A" });
        CORES.put("amarelo", new String[] { "#FFE08A", "#E9A93A" });
        CORES.put("vermelho", new String[] { "#F0897B", "#C5483B" });
        CORES.put("rosa", new String[] { "#F9BCCD", "#E05A86" });
        CORES.put("lilas", new String[] { "#CDBBF2", "#8F6FD0" });
        CORES.put("azul", new String[] { "#A9D8F5", "#4C8FD0" });
        CORES.put("verde", new String[] { "#A9E2C0", "#4FA67C" });
    }

    // deep, strong, accent, alt, soft, card, muted, pk, pkl
    static final Map<String, String[]> PALETAS = new HashMap<>();
    static {
        PALETAS.put("rosa", new String[] { "#4A2C3A", "#9E3A63", "#EA8EAB", "#F6C3D2", "#FFE4EC", "#FFF7FA", "#6F6875", "#E05A86", "#F3A6BF" });
        PALETAS.put("lavanda", new String[] { "#3D2A78", "#7552C9", "#A98BEB", "#DCCEFF", "#EEE6FF", "#FCFAFF", "#6B6680", "#9A78E6", "#CDB8F8" });
        PALETAS.put("menta", new String[] { "#14503E", "#1F7F62", "#5DC3A0", "#C2EEDC", "#DDF6EC", "#F8FDFB", "#5E706A", "#3FAF88", "#A6E0CB" });
        PALETAS.put("ceu", new String[] { "#1A3F6B", "#2F6FB8", "#6FAEEB", "#C9E2FA", "#E0EFFD", "#F9FCFF", "#5F6B7A", "#4A8FDB", "#A9D0F5" });
        PALETAS.put("pessego", new String[] { "#6E3412", "#B0531C", "#F5A06E", "#FFD5BB", "#FFE9DA", "#FFFBF7", "#76685F", "#EC7F45", "#FAC19E" });
    }

    // carinha de cada humor, a mesma do registro do dia
    static final Map<String, String[]> ICONES = new HashMap<>();
    static {
        ICONES.put("feliz", new String[] { "...kkkkk...", ".kkyyyyykk.", ".kyyyyyyyk.", "kyykyyykyyk", "kyykyyykyyk", "kyyyyyyyyyk", "kpykyyykypk", "kyyykkkyyyk", ".kyyyyyyyk.", ".kkyyyyykk.", "...kkkkk..." });
        ICONES.put("calma", new String[] { "...kkkkk...", ".kkGGGGGkk.", ".kGGGGGGGk.", "kGGGGGGGGGk", "kGkkGGGkkGk", "kGGGGGGGGGk", "kPGGGGGGGPk", "kGGkGGGkGGk", ".kGGkkkGGk.", ".kkGGGGGkk.", "...kkkkk..." });
        ICONES.put("alegre", new String[] { "...kkkkk...", ".kkyyyyykk.", ".kyyyyyyyk.", "kykkyyykkyk", "kkyykykyykk", "kyyyyyyyyyk", "kpykkkkkypk", "kyykpppkyyk", ".kyykkkyyk.", ".kkyyyyykk.", "...kkkkk..." });
        ICONES.put("energética", new String[] { ".....kkkkk.", "....kyyyk..", "...kyyyk...", "..kyyykkkk.", ".kyyyyyyk..", ".kkkkyyk...", "...kyyk....", "...kyk.....", "..kyk......", "..kk......." });
        ICONES.put("apaixonada", new String[] { "...kkkkk...", ".kkHHHHHkk.", ".kHHHHHHHk.", "kHrHrHrHrHk", "kHrrrHrrrHk", "kHHrHHHrHHk", "kHHHHHHHHHk", "kHHkkkkkHHk", ".kHHkkkHHk.", ".kkHHHHHkk.", "...kkkkk..." });
        ICONES.put("orgulhosa", new String[] { "...kkkkk...", ".kkyyyyykk.", ".kyyyyyyyk.", "kkkkkkkkkkk", "kykwkykwkyk", "kykkkykkkyk", "kyyyyyyyyyk", "kyyyyykkyyk", ".kykkkyyyk.", ".kkyyyyykk.", "...kkkkk..." });
        ICONES.put("manhosa", new String[] { "...kkkkk...", ".kkPPPPPkk.", ".kPPPPPPPk.", "kPwwPPPwwPk", "kPkwPPPkwPk", "kPkkPPPkkPk", "kpPPPPPPPpk", "kPPkPkPkPPk", ".kPPkPkPPk.", ".kkPPPPPkk.", "...kkkkk..." });
        ICONES.put("carente", new String[] { "...kkkkk...", ".kkssssskk.", ".ksssssssk.", "ksssssssssk", "kswkssswksk", "kskkssskksk", "ksssrsrsssk", "ksssrrrsssk", ".ksssrsssk.", ".kkssssskk.", "...kkkkk..." });
        ICONES.put("com saudade", new String[] { ".kk...kk...", "khhk.khhk..", "khwhkhhhk..", "khhhhhhhk..", "khhhhhhhk..", ".khhhhhk.B.", "..khhhk.BBB", "...khk..BBB", "....k....B." });
        ICONES.put("sensível", new String[] { "...kkkkk...", ".kkPPPPPkk.", ".kPPPPPPPk.", "kPPkPPPkPPk", "kPwkPPPkwPk", "kPBPPPPPBPk", "kPBPPPPPBPk", "kPPPkPkPPPk", ".kPPPkPPPk.", ".kkPPPPPkk.", "...kkkkk..." });
        ICONES.put("ciumenta", new String[] { "...kkkkk...", ".kkGGGGGkk.", ".kGGGGGGGk.", "kGkkGGGkkGk", "kGGGkGkGGGk", "kGGkGGGkGGk", "kGGGGGGGGGk", "kGGGkkkkGGk", ".kGkGGGGGk.", ".kkGGGGGkk.", "...kkkkk..." });
        ICONES.put("preguiçosa", new String[] { "...kkkkk...", ".kkbbbbbkk.", ".kbbbbbbbk.", "kbbbbbbbbbk", "kbkkkbkkkbk", "kbbbbbbbBbk", "kbbbkkkbBbk", "kbbbkpkbbbk", ".kbbkkkbbk.", ".kkbbbbbkk.", "...kkkkk..." });
        ICONES.put("triste", new String[] { "...kkkkk...", ".kkbbbbbkk.", ".kbbbbbbbk.", "kbbbbbbbbbk", "kbbkbbbkbbk", "kbbkbbbkbbk", "kbBbbbbbbbk", "kbBbkkkbbbk", ".kbkbbbkbk.", ".kkbbbbbkk.", "...kkkkk..." });
        ICONES.put("ansiosa", new String[] { "...kkkkk...", ".kkvvvvvkk.", ".kvvvvvvvk.", "kvwwvvvwwvk", "kvwkvvvkwvk", "kvvvvvvvvvk", "kvvvvvvvvvk", "kvkvkvkvkvk", ".kvkvkvkvk.", ".kkvvvvvkk.", "...kkkkk..." });
        ICONES.put("irritada", new String[] { "...kkkkk...", ".kkpppppkk.", ".kpppppppk.", "kpkpppppkpk", "kppkpppkppk", "kppkpppkppk", "kpppppppppk", "kpppkkkpppk", ".kpkpppkpk.", ".kkpppppkk.", "...kkkkk..." });
        ICONES.put("desanimada", new String[] { "...kkkkk...", ".kkvvvvvkk.", ".kvvvvvvvk.", "kvvvvvvvvvk", "kvkkkvkkkvk", "kvvkvvvkvvk", "kvvvvvvvvvk", "kvvvkkkkvvk", ".kvkvvvvvk.", ".kkvvvvvkk.", "...kkkkk..." });
        ICONES.put("estressada", new String[] { "...kkkkk...", ".kkoooookk.", ".koooooook.", "kokoooookok", "kookkokkook", "kookoookook", "koooooooook", "kokkkkkkkok", ".kkwkwkwkk.", ".kkoooookk.", "...kkkkk..." });
        ICONES.put("surtada", new String[] { "...kkkkk...", ".kkvvvvvkk.", ".kvvvvvvvk.", "kvwwwvwwwvk", "kvwkwvwkwvk", "kvwwwvwwwvk", "kvvkkkkkvvk", "kvvkpppkvvk", ".kvkkkkkvk.", ".kkvvvvvkk.", "...kkkkk..." });
        ICONES.put("compulsiva", new String[] { "...kkkkk...", ".kkpppppkk.", ".kpppppppk.", "kpwwwpwwwpk", "kpwkkpkkwpk", "kpwkwpwkwpk", "kpppppppppk", "kpkpkpkpkpk", ".kpkpkpkpk.", ".kkpppppkk.", "...kkkkk..." });
        ICONES.put("mudanças de humor", new String[] { "...kkkkk...", ".kkyyybbkk.", ".kyyyybbbk.", "kyykyybkbbk", "kyykyybkbbk", "kyyyyybbbBk", "kyyyyykkbBk", "kykyykbbkbk", ".kykkybbbk.", ".kkyyybbkk.", "...kkkkk..." });
        ICONES.put("pouca energia", new String[] { "..........", ".kkkkkkkk.", ".kwwwwwwkk", ".kpwwwwwkk", ".kpwwwwwkk", ".kpwwwwwkk", ".kwwwwwwkk", ".kkkkkkkk." });
        ICONES.put("confusa", new String[] { "...kkkkk...", ".kkoooookk.", ".koooooook.", "kokkoookook", "kokkooooook", "kooooookook", "koooooooook", "kookkookook", ".koookkook.", ".kkoooookk.", "...kkkkk..." });
        ICONES.put("apática", new String[] { "...kkkkk...", ".kkgggggkk.", ".kgggggggk.", "kgggggggggk", "kggkgggkggk", "kggkgggkggk", "kgggggggggk", "kggkkkkkggk", ".kgggggggk.", ".kkgggggkk.", "...kkkkk..." });
        ICONES.put("entediada", new String[] { "...kkkkk...", ".kkgggggkk.", ".kgggggggk.", "kgkkkgkkkgk", "kggkkggkkgk", "kgggggggggk", "kgggggggggk", "kggkkkkkggk", ".kgggggggk.", ".kkgggggkk.", "...kkkkk..." });
        ICONES.put("com medo", new String[] { "...kkkkk...", ".kkbbbbbkk.", ".kbbbbbbbk.", "kbwwbbbwwbk", "kbwkbbbwkbk", "kbwwbbbwwbk", "kbbbbbbbbbk", "kbbkkkkkbbk", ".kbkwwwkbk.", ".kkbbbbbkk.", "...kkkkk..." });
        ICONES.put("muito autocrítica", new String[] { "...kkkk....", "..kggggkk..", ".kgggggggk.", "kgggggggggk", "kgggggggggk", ".kkkkkkkkk.", "..B..B..B..", ".B..B..B...", "...........", "..B..B..B.." });
    }

    // letras que têm cor própria; k, h, H e m seguem o tema
    static final Map<String, String[]> TINTAS = new HashMap<>();
    static {
        TINTAS.put("w", new String[] { "#FFFFFF" });
        TINTAS.put("y", new String[] { "#FFD45C" });
        TINTAS.put("o", new String[] { "#F2A541" });
        TINTAS.put("g", new String[] { "#E0DADF" });
        TINTAS.put("v", new String[] { "#CDBBF2" });
        TINTAS.put("V", new String[] { "#8F6FD0" });
        TINTAS.put("b", new String[] { "#A9D8F5" });
        TINTAS.put("B", new String[] { "#5B9BD5" });
        TINTAS.put("e", new String[] { "#E8455F" });
        TINTAS.put("p", new String[] { "#E05A86" });
        TINTAS.put("P", new String[] { "#F7B3C6" });
        TINTAS.put("r", new String[] { "#C21E4F" });
        TINTAS.put("G", new String[] { "#8FD6AE" });
        TINTAS.put("n", new String[] { "#C99068" });
        TINTAS.put("N", new String[] { "#8E5C3C" });
        TINTAS.put("s", new String[] { "#FFDCC2" });
    }

    static final String[] ENVELOPE = { "kkkkkkkkkkkk", "kwkwwwwwwkwk", "kwwkwwwwkwwk", "kwwwkhhkwwwk", "kwwwhhhhwwwk", "kwwwwhhwwwwk", "kwwwwwwwwwwk", "kkkkkkkkkkkk" };

    static final String[] HUMOR_F = { "feliz", "calma", "alegre", "energética", "apaixonada", "orgulhosa", "manhosa", "carente", "com saudade", "sensível", "ciumenta", "preguiçosa", "triste", "ansiosa", "irritada", "desanimada", "estressada", "surtada", "compulsiva", "mudanças de humor", "pouca energia", "confusa", "apática", "entediada", "com medo", "muito autocrítica" };
    static final String[] HUMOR_M = { "feliz", "calmo", "alegre", "energético", "apaixonado", "orgulhoso", "manhoso", "carente", "com saudade", "sensível", "ciumento", "preguiçoso", "triste", "ansioso", "irritado", "desanimado", "estressado", "surtado", "compulsivo", "mudanças de humor", "pouca energia", "confuso", "apático", "entediado", "com medo", "muito autocrítico" };

    // palavras que entregam o humor no título de uma carta antiga
    static final Map<String, String[]> PISTAS = new HashMap<>();
    static {
        PISTAS.put("com saudade", new String[] { "saudades?" });
        PISTAS.put("com medo", new String[] { "medo|coragem" });
    }
}
