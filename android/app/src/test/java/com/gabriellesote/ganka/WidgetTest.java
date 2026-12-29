// android/app/src/test/java/com/gabriellesote/ganka/WidgetTest.java
// Confere as contas do widget no computador: carinhas, carta que combina e o estado montado a partir do banco.
package com.gabriellesote.ganka;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import java.util.Arrays;
import org.json.JSONObject;
import org.junit.Test;

public class WidgetTest {

    private static final String HOJE = "2026-12-29";

    private static JSONObject json(String s) throws Exception {
        return new JSONObject(s.replace('\'', '"'));
    }

    private static String carta(String cartas, String humor) throws Exception {
        JSONObject c = CartasDoHumor.para(json(cartas), "ele", humor, HOJE);
        return c == null ? null : c.optString("id");
    }

    @Test
    public void todoHumorTemCaraEmTodoBichinho() {
        for (String bicho : DesenhosWidget.BICHOS.keySet()) {
            int[] normal = MascoteHumor.desenhar(bicho, "branco", null, "rosa").px;
            for (String h : DesenhosWidget.HUMOR_F) {
                assertTrue(h, MascoteHumor.temCara(h));
                assertNotNull(h, DesenhosWidget.ICONES.get(h));
                for (String paleta : DesenhosWidget.PALETAS.keySet()) assertFalse(bicho + " " + h, Arrays.equals(normal, MascoteHumor.desenhar(bicho, "branco", h, paleta).px) && paleta.equals("rosa"));
            }
        }
    }

    @Test
    public void humorNoMasculinoAchaODesenho() {
        for (int i = 0; i < DesenhosWidget.HUMOR_M.length; i++) assertEquals(DesenhosWidget.HUMOR_F[i], CartasDoHumor.noFeminino(DesenhosWidget.HUMOR_M[i]));
        assertNull(CartasDoHumor.noFeminino("humor do futuro"));
    }

    @Test
    public void cartaQueCombina() throws Exception {
        assertEquals("a", carta("{'a':{'to':'ele','title':'x','humor':['triste'],'at':1}}", "triste"));
        assertEquals("marcada no feminino", "a", carta("{'a':{'to':'ele','title':'x','humor':['ansiosa'],'at':1}}", "ansioso"));
        assertEquals("a mais nova", "b", carta("{'a':{'to':'ele','humor':['triste'],'at':1},'b':{'to':'ele','humor':['triste'],'at':2}}", "triste"));
        assertNull("de outro humor", carta("{'a':{'to':'ele','title':'x','humor':['feliz'],'at':1}}", "triste"));
        assertNull("não é pra ele", carta("{'a':{'to':'ela','title':'x','humor':['triste'],'at':1}}", "triste"));
        assertNull("lacrada", carta("{'a':{'to':'ele','humor':['triste'],'unlockAt':'2026-12-30','at':1}}", "triste"));
        assertEquals("abre hoje", "a", carta("{'a':{'to':'ele','humor':['triste'],'unlockAt':'2026-12-29','at':1}}", "triste"));
    }

    @Test
    public void cartaAntigaValeOTitulo() throws Exception {
        assertEquals("a", carta("{'a':{'to':'ele','title':'abra quando estiver TRISTE','at':1}}", "triste"));
        assertEquals("a", carta("{'a':{'to':'ele','title':'abra quando sentir saudade','at':1}}", "com saudade"));
        assertEquals("a", carta("{'a':{'to':'ele','title':'quando precisar de coragem','at':1}}", "com medo"));
        assertNull("pedaço de palavra", carta("{'a':{'to':'ele','title':'infelizmente','at':1}}", "feliz"));
        assertNull("marcou nenhum", carta("{'a':{'to':'ele','title':'triste','humor':[],'at':1}}", "triste"));
    }

    @Test
    public void estadoVemDoBanco() throws Exception {
        JSONObject canto = json("{'logs':{'2026-12-29':{'ele':{'humor':['feliz','triste']}}},'letters':{'a':{'to':'ele','title':'oi','humor':['triste'],'at':1}}}");
        JSONObject e = DadosWidget.montar(json("{'palette':'menta'}"), json("{'pronoun':'ele'}"), canto, "ele", HOJE);
        assertEquals("o último marcado", "triste", e.optString("humor"));
        assertEquals("menta urso caramelo", e.optString("paleta") + " " + e.optString("bicho") + " " + e.optString("cor"));
        assertEquals("a", e.optJSONObject("carta").optString("id"));
        JSONObject vazio = DadosWidget.montar(json("{}"), json("{'avatar':{'b':'panda','c':'preto'}}"), json("{}"), "ele", HOJE);
        assertFalse(vazio.has("humor") || vazio.has("carta"));
        assertEquals("panda", vazio.optString("bicho"));
    }
}
