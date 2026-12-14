const quantItems = [
  ['A fest team sold 180 of its 240 passes by lunch. What percentage sold?', '75%', '70%', '80%', '60%', 'Divide 180 by 240 and multiply by 100.'],
  ['During MUN, 84 of 96 lunch coupons were used. What is the unused fraction in simplest form?', '1/8', '1/6', '7/8', '1/12', '12 coupons remain. Simplify 12/96 by dividing both by 12.'],
  ['A fest budget of ₹840 is split between snacks and posters in ratio 4:3. How much is for posters?', '₹360', '₹480', '₹280', '₹120', 'There are seven parts. Each part is ₹120 and posters get three.'],
  ['Four debugging sessions took 25, 35, 40 and 60 minutes. What was their average?', '40 minutes', '45 minutes', '35 minutes', '160 minutes', 'Total 160 minutes divided by 4 gives 40.'],
  ['The book stall pays ₹250 for a book and sells it for ₹300. What is the profit percentage?', '20%', '16⅔%', '25%', '50%', 'Profit is ₹50. Use the cost of ₹250 as the base.'],
  ['Anu can set up the booth in 4 hours and Ravi in 12. How long together?', '3 hours', '4 hours', '8 hours', '16 hours', 'Together their rate is 1/4 + 1/12 = 1/3 booth per hour.'],
  ['A 200 m train travels at 72 km/h. How long does it take to pass a pole?', '10 s', '5 s', '14.4 s', '20 s', '72 km/h is 20 m/s. Time equals 200/20.'],
  ['A club deposits ₹2,000 for two years at 10% compounded annually. How much interest is earned?', '₹420', '₹400', '₹440', '₹2,420', 'The final amount is 2,000 × 1.1² = 2,420. Subtract principal.'],
  ['A library bell rings every 18 minutes and a lab reminder every 24 minutes. They ring together now. When next?', '72 minutes', '6 minutes', '42 minutes', '48 minutes', 'Use LCM(18,24) = 2³ × 3² = 72.'],
  ['A campus poster is resized to an area of 98 square units. What is the side of the square?', '7√2', '14√2', '49', '2√7', 'Take √98 = √(49 × 2) = 7√2.'],
  ['The café mixes 20% and 50% juice in ratio 2:1. What percent is the mixture?', '30%', '35%', '40%', '23⅓%', 'Weight concentrations by the ratio: (2×20 + 1×50)/3 = 30%.'],
  ['A stage row has 12 seats and each next row has 4 more. How many seats are in row 8?', '40', '44', '32', '36', 'There are seven increases after row 1: 12 + 7×4.'],
  ['Six volunteers can form a two-person registration team. How many teams?', '15', '30', '12', '36', 'Count 6×5 ordered pairs, then divide by 2.'],
  ['A prize bag contains 5 blue and 3 green tokens. What is the chance of drawing a green token?', '3/8', '3/5', '5/8', '1/3', 'There are 3 favorable tokens among 8 total.'],
  ['Five clubs sold 20, 22, 25, 25 and 58 tickets. Which is the median?', '25', '30', '22', '20', 'The third value of the sorted five is 25. The mean is 30.'],
  ['A triangular stage backdrop is 8 m wide with a perpendicular height of 3 m. What is its area?', '12 m²', '24 m²', '11 m²', '16 m²', 'Use base × height / 2.'],
  ['A recurring standup happens every 9 days. If today’s was on Monday, what is the next meeting day?', 'Wednesday', 'Tuesday', 'Thursday', 'Friday', 'Remove one full week from 9 days. Two days remain. Move two days ahead from Monday.'],
];
const logicalItems = [
  ['The lab’s issue counts go 3, 7, 13, 21. What is next if differences increase by 2?', '31', '28', '32', '30', 'The gaps are 4, 6 and 8, so the next gap is 10.'],
  ['CAMP becomes DBNQ by moving each letter forward. What does FEST become?', 'GFTU', 'GFSU', 'FETU', 'EDRS', 'F→G, E→F, S→T and T→U.'],
  ['A volunteer walks 6 m east and 8 m north. How far from the start?', '10 m', '14 m', '8 m', '2 m', 'The legs are perpendicular. √(36+64) is 10.'],
  ['Asha’s mother has one brother, Vivek. What is Vivek to Asha?', 'Maternal uncle', 'Paternal uncle', 'Brother', 'Grandfather', 'A mother’s brother is a maternal uncle.'],
  ['All coders are club members. No club member is a judge. What must be true?', 'No coder is a judge', 'All judges are coders', 'Some judges are club members', 'Some coders are judges', 'Coders are inside the club set, which is disjoint from judges.'],
  ['A, B, C and D face north in one row. B is in slot 2. C is immediately right of B. A is left of B. Who is in slot 4?', 'D', 'A', 'B', 'C', 'Slots 1–3 must be A, B, C, so D is in slot 4.'],
  ['Scores satisfy A > B, B ≥ C and D > B. What must be true?', 'A > C', 'A > D', 'C > D', 'D = A', 'A > B ≥ C implies A > C. A and D are unordered.'],
  ['A sign icon rotates 90° clockwise in each frame. The first frame points ↑. Where does the fourth point?', '←', '↓', '→', '↑', 'Three clockwise turns yield up, right, down, left.'],
];

const plots = ['MUN registration', 'the fest’s food court', 'a lab demo', 'the coding club', 'a campus placement drive'];
export function bonusQuestion(day, attempt) {
  const base = 100 + 20 * ((day.i + attempt * 7) % 21);
  const percent = [5, 10, 15, 20, 25, 30, 40, 50][(day.i + attempt) % 8];
  const answer = base * percent / 100;
  const mental = {
    5:'Find 10% by dividing by 10, then halve it.',
    10:'Divide by 10.',
    15:'Add 10% and half of that 10%.',
    20:'Divide by 5.',
    25:'Divide by 4.',
    30:'Divide by 10, then multiply by 3.',
    40:'Divide by 5, then double the result.',
    50:'Divide by 2.'
  };
  const units = value => value + ' passes';
  return ['At ' + plots[attempt % plots.length] + ', ' + base + ' passes were issued. ' + percent + '% were reserved. How many were reserved?', units(answer), units(answer + 5), units(answer + 10), units(answer - 2), mental[percent]+' '+base+' × '+percent+' ÷ 100 = '+units(answer)+'.'];
}

export function quizFor(day, round = 0) {
  const items = round ? [bonusQuestion(day, round), logicalItems[(day.l + round) % logicalItems.length]] : [quantItems[day.q], logicalItems[day.l], bonusQuestion(day, day.i % 5)];
  return items.map(([question, answer, b, c, d, explanation], index) => {
    const choices = [answer, b, c, d];
    const shift = (day.i + index + round) % choices.length;
    const quickTrack=index===1?'puzzle':index===0&&!round?'story':'bonus';
    const quickIndex=index===1?(day.l+round)%logicalItems.length:day.q;
    return { question, answer, quickTrack,quickIndex, choices:[...choices.slice(shift), ...choices.slice(0, shift)], explanation };
  });
}

export const telugu = {
  quant:[
    'శాతం అంటే వందలో ఎంత భాగమో చెప్పడం. మార్పును లెక్కించేటప్పుడు తేడాను మొదటి విలువతో భాగించి వందతో గుణించండి.',
    'రెండు భిన్నాలను పోల్చాలంటే వాటి హారాలను సమానం చేయండి. ఒక సంఖ్య అంకెల మొత్తం తొమ్మిదితో భాగమైతే ఆ సంఖ్య కూడా తొమ్మిదితో భాగమవుతుంది.',
    'నిష్పత్తిలో ఉన్న భాగాలను ముందు కలపండి. మొత్తం విలువను ఆ భాగాల సంఖ్యతో భాగిస్తే ఒక్క భాగం విలువ వస్తుంది.',
    'సగటు అంటే విలువల మొత్తం, వాటి సంఖ్యతో భాగించడం. రెండు సమూహాల పరిమాణాలు వేరు అయితే వాటి మొత్తాలను వాడండి.',
    'లాభ శాతానికి కొన్న ధరను వాడండి. తగ్గింపు శాతానికి ప్రకటించిన ధరను వాడండి.',
    'ఒక పనిని ఆరు గంటల్లో చేస్తే గంటకు ఆరులో ఒక భాగం పూర్తవుతుంది. ఇద్దరు కలిసి చేస్తే వారి వేగాలను కలపండి.',
    'దూరం అంటే వేగాన్ని సమయంతో గుణించడం. ఒకే దిశలో సాపేక్ష వేగం అంటే వేగాల తేడా.',
    'సాధారణ వడ్డీకి మొదటి మూలధనమే ఆధారం. చక్రవడ్డీలో పాత వడ్డీ కూడా తరువాతి కాలానికి ఆధారంలో చేరుతుంది.',
    'రెండు గంటలు మళ్లీ ఒకేసారి మోగే సమయం కోసం వాటి కాలాల కనిష్ఠ సామాన్య గుణిజాన్ని కనుక్కోండి.',
    'ఒకే ఆధారం ఉన్న ఘాతాలను గుణిస్తే ఘాతాంకాలను కలపండి. వర్గమూలంలో పూర్ణ వర్గాన్ని బయటకు తీయండి.',
    'మిశ్రమంలో మొత్తం పరిమాణంతో పాటు ద్రావణంలోని పదార్థ పరిమాణాన్ని విడిగా లెక్కించండి.',
    'సమాన తేడా ఉన్న శ్రేణిలో ప్రతి అడుగుకూ ఒకే సంఖ్యను కలుపుతాం. సమాన నిష్పత్తి ఉన్న శ్రేణిలో ఒకే సంఖ్యతో గుణిస్తాం.',
    'క్రమం ముఖ్యం అయితే అమరికల సంఖ్యను లెక్కించండి. క్రమం ముఖ్యం కాకపోతే ఎంపికల సంఖ్యను లెక్కించండి.',
    'సమాన అవకాశాలు ఉన్నప్పుడు అనుకూల ఫలితాల సంఖ్యను మొత్తం ఫలితాలతో భాగించండి.',
    'సంఖ్యలను క్రమంలో పెట్టిన తరువాత మధ్య విలువ మధ్యకం. ఎక్కువసార్లు కనిపించే విలువ బాహుళకం.',
    'త్రిభుజ వైశాల్యం అంటే భూమి, లంబ ఎత్తు గుణించి రెండుతో భాగించడం.',
    'వారం ఏడు రోజులకు పునరావృతం అవుతుంది. రోజుల సంఖ్యను ఏడుతో భాగించి శేషం ఆధారంగా ముందుకు కదలండి.',
  ],
  logic:[
    'శ్రేణిలో పక్కపక్క సంఖ్యల తేడాలను రాయండి. కనిపించిన నియమం ప్రతి పదానికి సరిపోతుందో చూడండి.',
    'కోడ్‌లో ప్రతి అక్షరం ఏ విధంగా మారిందో చూడండి. అదే నియమాన్ని కొత్త పదానికి వర్తింపజేయండి.',
    'తూర్పు, ఉత్తరం వైపు నడిచిన దూరాలను వేర్వేరుగా గమనించండి. నేరుగా ఉన్న దూరానికి పైథాగరస్ నియమాన్ని వాడండి.',
    'బంధుత్వ ప్రశ్నలో కుటుంబ వృక్షాన్ని గీయండి. చెప్పిన సంబంధాలను మాత్రమే వాడండి.',
    'ప్రతి వాక్యాన్ని సమూహాలతో చూపించండి. అన్ని సాధ్యమైన చిత్రాల్లో నిజమైన నిర్ణయమే తప్పనిసరిగా నిజం.',
    'సీట్లకు సంఖ్యలు ఇవ్వండి. ముందుగా స్థానం స్పష్టంగా చెప్పిన వ్యక్తిని ఉంచండి.',
    'అసమానతల దిశ ఒకే వైపు ఉన్నప్పుడే వాటిని సరైన విధంగా కలపగలం. సమాచారం సరిపోతుందా అని విడివిడిగా పరీక్షించండి.',
    'బొమ్మల్లో భ్రమణం, రంగు, స్థానం మరియు ఆకారాల సంఖ్యను వేర్వేరుగా గమనించండి.',
  ],
};
