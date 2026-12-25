// Los meses y la frase del cumpleaños. Cada idioma con sus propias fechas.
export default {
  es: { meses: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"], cumple: (m, d) => {
    const x = m * 100 + d;
    if (x === 229) return "Naciste un 29 de febrero. Tenés preparada la respuesta para quien pregunta cuántos años cumplís \"de verdad\".";
    if (x >= 1215) return "Toda la vida te han dado un solo regalo \"por las dos cosas\": cumpleaños y Navidad.";
    if (m === 12 || x > 1103) return "En la escuela casi nunca te cantaron: tu cumpleaños siempre cayó en vacaciones.";
    if (x >= 1101) return "En tu cumpleaños ha habido fiambre. Y alguien dijo que era \"por vos\".";
    if (x >= 1025) return "Por lo menos una vez te cantaron con alguien disfrazado en la foto.";
    if (m === 10) return "En la escuela cumplías en plenos exámenes finales. Te cantaron con el cuaderno en la mano.";
    if (m === 9) return "En la escuela, tu cumpleaños competía con la antorcha y la banda. Y perdía.";
    if (m === 8) return "Alguna vez te dijeron \"lo celebramos el otro fin de semana\". Ese fin de semana nunca llegó.";
    if (m === 7) return "Tu cumpleaños cae con el bono 14. Ya usaste la frase \"me lo merezco\".";
    if (m === 6) return "Planeaste algo al aire libre por tu cumpleaños, y llovió.";
    if (m === 5) return "Tu cumpleaños compite con el Día de la Madre. Y pierde.";
    if (x >= 322 && x <= 425) return "Más de una vez tu cumpleaños cayó en Semana Santa y todo el mundo andaba en la playa.";
    if (m === 4) return "Vos avisás de tu cumpleaños \"como de casualidad\", unos días antes.";
    if (m === 3) return "En tu cumpleaños alguien se acuerda hasta en la noche y te escribe con mucha pena.";
    if (m === 2) return "Ya te preguntaron si tu regalo era de cumpleaños o del Día del Cariño.";
    return "Cumplís cuando nadie tiene pisto. Más de una vez oíste: \"te debo el regalo\".";
  } },
  ko: { meses: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"], cumple: (m, d) => {
    const x = m * 100 + d;
    if (x === 229) return "2월 29일생. '그럼 몇 살이야?' 소리를 지겹게 들어서 대답도 정해 놨죠.";
    if (x >= 1215) return "생일 선물이랑 크리스마스 선물, 평생 하나로 퉁쳤죠.";
    if (m === 12) return "생일 축하를 송년회에서 '겸사겸사' 받아 봤죠.";
    if (x > 1115) return "수능 무렵이라 온 나라가 조용한데 혼자 생일이었던 적 있죠.";
    if (m === 11) return "생일 선물로 빼빼로 받은 적 있죠.";
    if (m === 10) return "생일만 되면 중간고사였죠. 케이크 먹고 문제집 폈고.";
    if (m === 9) return "생일이 추석이랑 겹친 해가 있었죠. 케이크 자리에 송편이 있었고.";
    if (m === 8) return "생일에 친구들 부르려니 다 휴가 가고 없었죠.";
    if (m === 7) return "생일에 비 온 기억이 더 많죠. 장마 한가운데라.";
    if (m === 6) return "생일 지나면 바로 기말고사라, 제대로 논 적이 없죠.";
    if (m === 5) return "어린이날, 어버이날, 스승의날에 밀려서 '생일은 같이 하자' 소리 들어 봤죠.";
    if (m === 4) return "생일이 꼭 중간고사 기간이었죠. 벚꽃도 생일도 창문으로만 봤고.";
    if (m === 3) return "새 학기라 아직 안 친해서, 생일이라고 말도 못 하고 지나간 해가 있죠.";
    if (m === 2) return "생일 즈음이면 졸업에 반 배정에, 다들 정신이 없었죠.";
    return "생일이 늘 겨울방학이라, 반에서 축하 노래 받아 본 적이 거의 없죠.";
  } },
  en: { meses: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], cumple: (m, d) => {
    const x = m * 100 + d;
    if (x === 229) return "Born on February 29. You've had an answer ready for the \"so how old are you really?\" joke since second grade.";
    if (x >= 1215) return "All your life you've gotten one present \"for both\": birthday and Christmas.";
    if (x === 1031 || x === 1030) return "There's a photo of your birthday where someone in a costume looks better than you.";
    if (x >= 1118 && x <= 1130) return "Some years your birthday cake has been a pumpkin pie with a candle in it.";
    if (x >= 701 && x <= 707) return "As a kid you were told the fireworks were for you. You believed it a little too long.";
    if (x >= 212 && x <= 216) return "Someone has asked if your present was for your birthday or for Valentine's Day.";
    return ["Your birthday comes when everyone's broke and on a diet. The cake was \"just a small one.\"", "Your birthday plans have been cancelled by the weather. More than once.", "You've had a birthday where it was too cold for outside and too warm for a coat.", "At least once, someone told you a fake \"happy birthday\" story and blamed April.", "Your birthday loses to Mother's Day. Every year. Nobody can win that one.", "Your birthday was always right when school ended, so half the class was gone.", "Your birthday party had more sunburns than guests.", "In August everyone's away. You blew out the candles over a video call.", "Your birthday was the first week of school, before anyone knew your name.", "You always say you don't want anything big. You check who remembered anyway.", "Your birthday comes when everybody's already saving for the holidays.", "Your birthday always turns into the office holiday party."][m - 1];
  } },
};
