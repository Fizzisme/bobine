/**
 * Phonetics (British, same style as the D table in data.js) for every subtitle word that has none there: function
 * words, and the words whose meaning is looked up online (the free API often returns no phonetics, e.g. "potatoes").
 * One line = "word ipa", keyed like normalize(): lower case, letters and apostrophes only.
 */
const TABLE = `
can kæn|i aɪ|your jɔː(r)|could kʊd|you juː|me miː|a ə|are ɑː(r)|to tuː|yes jes|i'd aɪd|an ən|or ɔː(r)|with wɪð|what wɒt|of əv|do duː|we wiː|i'll aɪl|and ænd|how haʊ|as æz|well wel|the ðə|for fɔː(r)|is ɪz|my maɪ|okay əʊˈkeɪ|that ðæt|in ɪn|be biː|some sʌm|we'd wiːd|no nəʊ|don't dəʊnt|i'm aɪm|there ðeə(r)|will wɪl|that's ðæts|it ɪt|doesn't ˈdʌznt|on ɒn|when wen|it's ɪts|at æt|we're wɪə(r)|here hɪə(r)|this ðɪs|if ɪf|any ˈeni|was wɒz|too tuː|did dɪd|but bʌt|weren't wɜːnt|one wʌn|you'll juːl|off ɒf|out aʊt|about əˈbaʊt|two tuː|may meɪ|why waɪ|you're jʊə(r)|all ɔːl|he hiː|three θriː|should ʃʊd|seven ˈsevn|not nɒt|yet jet|up ʌp|very ˈveri|has hæz
take teɪk|order ˈɔːdə(r)|give ɡɪv|few fjuː|more mɔː(r)|minutes ˈmɪnɪts|certainly ˈsɜːtnli|time taɪm|ready ˈredi|eightounce ˌeɪt ˈaʊns|steak steɪk|please pliːz|potatoes pəˈteɪtəʊz|rice raɪs|baked beɪkt|mashed mæʃt|french frentʃ|fries fraɪz|done dʌn|mediumrare ˌmiːdiəm ˈreə(r)|anything ˈeniθɪŋ|start stɑːt|salad ˈsæləd|greek ɡriːk|italian ɪˈtæliən|caesar ˈsiːzə(r)|oil ɔɪl|vinegar ˈvɪnɪɡə(r)|dressing ˈdresɪŋ|beverage ˈbevərɪdʒ|large lɑːdʒ|diet ˈdaɪət|coke kəʊk|dessert dɪˈzɜːt|suggest səˈdʒest|apple ˈæpl|pie paɪ|favorite ˈfeɪvərɪt|try traɪ|put pʊt|right raɪt|hot hɒt|rolls rəʊlz|butter ˈbʌtə(r)
table ˈteɪbl|four fɔː(r)|reservation ˌrezəˈveɪʃn|afraid əˈfreɪd|minute ˈmɪnɪt|wait weɪt|prefer prɪˈfɜː(r)|booth buːð|matter ˈmætə(r)|rather ˈrɑːðə(r)|sit sɪt|inside ɪnˈsaɪd|patio ˈpætiəʊ|name neɪm|call kɔːl|montague ˈmɒntəɡjuː|spell spel|look lʊk|menus ˈmenjuːz|while waɪl|waiting ˈweɪtɪŋ
help help|looking ˈlʊkɪŋ|department dɪˈpɑːtmənt|sale seɪl|today təˈdeɪ|let let|know nəʊ|sweater ˈswetə(r)|rooms ruːmz|bit bɪt|big bɪɡ|smaller ˈsmɔːlə(r)|size saɪz|check tʃek|rack ræk|great ɡreɪt|pay peɪ|debit ˈdebɪt|cards kɑːdz|course kɔːs|open ˈəʊpən|account əˈkaʊnt|us ʌs|receive rɪˈsiːv|purchase ˈpɜːtʃəs|sounds saʊndz|fill fɪl|form fɔːm|temporary ˈtemprəri|card kɑːd|actual ˈæktʃuəl|mailed meɪld|weeks wiːks|extra ˈekstrə|discount ˈdɪskaʊnt|comes kʌmz|including ɪnˈkluːdɪŋ|tax tæks|bargain ˈbɑːɡən
return rɪˈtɜːn|shirt ʃɜːt|ask ɑːsk|returning rɪˈtɜːnɪŋ|bought bɔːt|son sʌn|small smɔːl|receipt rɪˈsiːt|sorry ˈsɒri|refunds ˈriːfʌndz|items ˈaɪtəmz|exchange ɪksˈtʃeɪndʒ|something ˈsʌmθɪŋ|else els|store stɔː(r)|credit ˈkredɪt|larger ˈlɑːdʒə(r)|sold səʊld|long lɒŋ|year jɪə(r)|next nekst|week wiːk|see siː|find faɪnd|might maɪt
mr ˈmɪstə(r)|perez ˈperez|feeling ˈfiːlɪŋ|sore sɔː(r)|throat θrəʊt|days deɪz|ago əˈɡəʊ|other ˈʌðə(r)|symptoms ˈsɪmptəmz|slight slaɪt|fever ˈfiːvə(r)|going ˈɡəʊɪŋ|prescription prɪˈskrɪpʃn|antibiotic ˌæntibaɪˈɒtɪk|pill pɪl|times taɪmz|probably ˈprɒbəbli|feel fiːl|couple ˈkʌpl|doctor ˈdɒktə(r)|barnes bɑːnz
hi haɪ|amy ˈeɪmi|bill bɪl|doing ˈduːɪŋ|bad bæd|calling ˈkɔːlɪŋ|talk tɔːk|weekend ˌwiːkˈend|got ɡɒt|plans plænz|mind maɪnd|hockey ˈhɒki|game ɡeɪm|saturday ˈsætədeɪ|night naɪt|really ˈriːəli|last lɑːst|dinner ˈdɪnə(r)|go ɡəʊ|movie ˈmuːvi|want wɒnt|pick pɪk|meet miːt|theater ˈθɪətə(r)|arrange əˈreɪndʒ|bye baɪ
charlie ˈtʃɑːli|roommate ˈruːmmeɪt|richard ˈrɪtʃəd|hello həˈləʊ|amy's ˈeɪmiz|brother ˈbrʌðə(r)|pleased pliːzd|told təʊld|i've aɪv|forward ˈfɔːwəd|meeting ˈmiːtɪŋ|you've juːv|finally ˈfaɪnəli|met met
`;
export const IPA = Object.fromEntries(
  TABLE.trim()
    .split(/[|\n]/)
    .map((e) => {
      const cut = e.indexOf(" ");
      return [e.slice(0, cut), e.slice(cut + 1)];
    }),
);
