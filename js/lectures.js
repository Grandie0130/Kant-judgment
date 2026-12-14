// 講義構成（Karsten Harries, Kant, Critique of Judgment: Seminar Notes, Yale, Fall 2016）
// 要約は本サイト独自の書き下ろし。引用は短い抜粋のみ（Pluhar 訳, Hackett 1987, Harries 講義録経由）。
// {漢字|かな} はルビ記法。

import { EXTRA } from './lec/index.js';

export const SOURCE_URL = 'https://bpb-us-w2.wpmucdn.com/campuspress.yale.edu/dist/8/1250/files/2012/09/Kant-Critiq-2fsvot9.pdf';

const BASE_LECTURES = [
  { id: 'l1', no: 1, open: false, wing: 'prologue', title: { ja: '序論 ― 芸術・近代・世界像', en: 'Introduction' }, pages: '3–16' },
  { id: 'l2', no: 2, open: false, wing: 'prologue', title: { ja: 'バウムガルテンと美学の誕生', en: 'Baumgarten and the Birth of Aesthetics' }, pages: '17–31' },

  { id: 'l3', no: 3, open: true, wing: 'beauty', pages: '32–49',
    title: { ja: '序文と序論 ― 判断力という架け橋', en: 'Preface and Introduction' },
    lead: { ja: 'なぜカントは「趣味の批判」を書くに至ったのか。自然と自由のあいだに口を開けた深淵を、判断力はいかに架橋するのか。', en: 'Why did Kant come to write a critique of taste, and how does judgment bridge the gulf between nature and freedom?' },
    sections: [
      { id: 'l3s1', title: { ja: '「むなしい期待」から新しい先天的原理へ', en: 'From a “vain hope” to a new a priori principle' }, pages: '32–35',
        body: {
          ja: 'カントは長いあいだ、美しいものの判定は哲学的に扱えないと考えていた。1764年の『美と崇高の感情にかんする観察』はバークら英国の趣味論の流儀で書かれた、娯楽的な随筆にすぎない。1781年の『純粋理性批判』初版では、美の判定を理性の原理のもとにもたらそうとするバウムガルテンの試みを「むなしい期待」と退けている。趣味の規則は経験に由来し、先天的法則にはなりえない、というのである。ところが1787年末、ラインホルト宛書簡でカントは、趣味の批判のなかに「新しい種類の先天的原理」を見いだしたと告げる。きっかけは芸術への新たな省察というより、理論哲学と実践哲学のあいだに目的論の場所を与えるという、体系上の要請だった。こうして構想された『趣味の批判』は、より包括的な『判断力批判』の第一部へと組み込まれる。',
          en: 'For years Kant held that the judging of beauty could not be treated philosophically. His 1764 Observations was an entertaining essay in the manner of Burke. In 1781 he dismissed Baumgarten’s attempt to bring the judging of beauty under principles of reason as a “vain hope”: rules of taste come from experience and can never be a priori laws. But in a December 1787 letter to Reinhold he announces “a new kind of principles a priori,” prompted less by new thoughts on art than by systematic demands: teleology needed a place between theoretical and practical philosophy. The planned Critique of Taste became the first part of the Critique of Judgment.' },
        quote: { text: 'The Germans are the only ones who now use the word “aesthetics” to refer to what others call a critique of taste.', ref: 'KrV A 21 · Harries p.33' },
        terms: ['geschmack', 'analogon'] },
      { id: 'l3s2', title: { ja: '領野・地盤・領域、そして深淵', en: 'Field, territory, domain — and the gulf' }, pages: '35–40',
        body: {
          ja: '哲学は、自然概念によって立法する理論哲学と、自由概念によって立法する実践哲学とに分かれる。概念が客観に関係する範囲が「領野（Feld）」、そのうち認識が可能な部分が「地盤（Boden）」、さらに概念が立法する部分が「領域（Gebiet）」である。悟性と理性は経験という同じ地盤の上で、それぞれ異なる立法を行う。しかし自然概念は対象を直観において現象としてしか示せず、自由概念は対象を物自体として示しうるが直観においてではない。こうして感性的なものと{超感性的|ちょうかんせいてき}なもののあいだに「見渡しがたい深淵」が口を開ける。それでも自由は感性界のなかで実現されるべきである以上、両者を結ぶ根拠がなければならない。',
          en: 'Philosophy divides into theoretical (legislating through concepts of nature) and practical (through the concept of freedom). The range where concepts refer to objects is a field (Feld); where cognition is possible, a territory (Boden); where concepts legislate, a domain (Gebiet). Understanding and reason legislate differently on the same territory of experience. The concept of nature presents objects in intuition only as appearances; the concept of freedom presents its object as a thing in itself, but not in intuition. Hence an “immense gulf” between the sensible and the supersensible. Yet freedom is to be actualized in the sensible world, so some basis must unite them.' },
        quote: { text: 'Hence an immense gulf is fixed between the domain of the concept of nature, the sensible, and the domain of the concept of freedom, the supersensible …', ref: 'Pluhar 14–15 · Harries p.39' },
        terms: ['naturbegriff', 'freiheitsbegriff', 'uebersinnlich', 'kluft'] },
      { id: 'l3s3', title: { ja: '規定的判断力と反省的判断力', en: 'Determinative and reflective judgment' }, pages: '40–43',
        body: {
          ja: '判断力は悟性と理性のあいだの媒介項であり、心の三能力（認識能力・快不快の感情・欲求能力）のうち快不快の感情に対応する。普遍が与えられていて特殊をそこへ包摂するとき、判断力は「規定的」である（「このバラは赤い」）。特殊だけが与えられ、普遍を見いださねばならないとき、判断力は「反省的」である。Harries はニュートンとリンゴの伝説で説明する。惑星もコーヒーの渦も落ちる木も同じ力の表現だと直観すること――それが反省的判断の運動である。悟性の普遍的法則が規定しないまま残す多様な自然形式について、それでも法則があると想定してよい根拠は、悟性のうちにはない。',
          en: 'Judgment mediates between understanding and reason and corresponds to the feeling of pleasure and displeasure among the soul’s three powers. When the universal is given and the particular is subsumed under it, judgment is determinative (“this rose is red”). When only the particular is given and the universal must be found, it is reflective. Harries’ example: Newton under the apple tree intuiting that planets, swirling coffee and falling trees express one force. The understanding itself gives no ground for our confidence that the diverse forms it leaves undetermined obey laws.' },
        quote: { text: 'If the universal (the rule, principle, law) is given, the judgment, which subsumes the particular under it, is determinative … But if only the particular is given and judgment has to find the universal for it, then this power is merely reflective.', ref: 'Pluhar 18–19 · Harries p.42' },
        terms: ['urteilskraft', 'bestimmend', 'reflektierend', 'lust', 'begehrung'] },
      { id: 'l3s4', title: { ja: '自然の合目的性と快', en: 'The purposiveness of nature and pleasure' }, pages: '43–47',
        body: {
          ja: '反省的判断力は、経験的法則の多様が、あたかも（われわれのものではない）悟性によって与えられたかのような統一をもつと想定する。これが「自然の{合目的性|ごうもくてきせい}」という超越論的概念である。それは自然に何かを帰属させるのではなく、判断力が自分自身に与える主観的原理（格率）にすぎない。だからこそ、経験的法則のあいだに体系的統一を実際に見いだすと、まるで幸運な偶然に恵まれたかのように、われわれは喜ぶ――正確には、ある必要から解放される。そして、与えられた表象が意図せずして{構想力|こうそうりょく}を{悟性|ごせい}と調和させ、その調和が快を引き起こすとき、その判断は対象の合目的性についての美感的判断となる。',
          en: 'Reflective judgment assumes that the diversity of empirical laws has a unity as if given by an understanding (though not ours). This transcendental concept of the purposiveness of nature attributes nothing to nature; it is a subjective principle (maxim) judgment gives to itself. Hence we rejoice — are relieved of a need — when, as if by lucky chance, we find systematic unity. And when a presentation unintentionally brings imagination into harmony with understanding, arousing pleasure, the judgment is an aesthetic judgment about the object’s purposiveness.' },
        quote: { text: 'This is why we rejoice (actually we are relieved of a need) when, just as if it were a lucky chance favoring our aim, we do find such a systematic unity among merely empirical laws …', ref: 'Pluhar 23–24 · Harries p.44' },
        terms: ['zweckmaessigkeit', 'einbildungskraft', 'verstand', 'aesthetisch'] },
      { id: 'l3s5', title: { ja: '美感的判断と目的論的判断 ― 判断の地図', en: 'Aesthetic and teleological judgment — a map' }, pages: '47–49',
        body: {
          ja: '合目的性の表し方は二つある。対象の形式が、概念に先立つ把捉において認識諸能力と調和するという主観的なしかた（＝美、趣味による判定）と、対象の形式がそのものの概念にもとづく可能性と調和するという客観的なしかた（＝自然目的、悟性と理性による判定）である。前者が第一部「美感的判断力の批判」、後者が第二部「目的論的判断力の批判」になる。判断力は自然の超感性的基体に「知性による規定可能性」を与え、理性はそれを実践的に規定する。こうして判断力は自然概念の領域から自由概念の領域への移行を可能にする。Harries は講義の付録で、判断の種類を図式化している。',
          en: 'Purposiveness can be presented subjectively — the form of the object harmonizing, prior to any concept, with the cognitive powers (beauty, judged by taste) — or objectively — the form harmonizing with the thing’s possibility according to its concept (natural purposes, judged by understanding and reason). Hence Part One (aesthetic judgment) and Part Two (teleological judgment). Judgment gives nature’s supersensible substrate determinability; reason gives it determination. Judgment thus makes the transition from nature to freedom possible. Harries’ appendix diagrams the kinds of judgment.' },
        diagram: [
          ['A — a, b, c, d', { ja: '規定的判断（包摂）', en: 'Determinative (subsumption)' }],
          ['a, b, c, d — A', { ja: '反省的判断（比較・抽象）／目的論的判断＝目的ある合目的性', en: 'Reflective / teleological: purposiveness with a purpose' }],
          ['a, b, c, d — X', { ja: '美感的判断＝目的なき合目的性', en: 'Aesthetic: purposiveness without a purpose' }],
        ],
        quote: { text: 'Thus judgment makes possible the transition from the domain of the concept of nature to that of the concept of freedom.', ref: 'Harries p.48' },
        terms: ['teleologisch', 'zmozw'] },
    ] },

  { id: 'l4', no: 4, open: true, wing: 'beauty', pages: '50–63',
    title: { ja: '経験論への批判 ― 関心なき適意', en: 'Kant’s Critique of Empiricism' },
    lead: { ja: '美は「おいしい」と同じ種類の快なのか。第一契機「関心」と第二契機「普遍的な声」から、英国趣味論とカントの分岐点を見る。', en: 'Is beauty a pleasure of the same kind as “delicious”? Through the first and second moments, see where Kant parts ways with British theories of taste.' },
    sections: [
      { id: 'l4s1', title: { ja: '「趣味」の時代 ― 第六感、標準、ラグー', en: 'The age of taste: sixth sense, standard, ragout' }, pages: '50–55',
        body: {
          ja: '17〜18世紀の知的風土は、理性と趣味の対立によって形づくられる。デュボスは美を判定する「第六感」を語り、ラグーの味を幾何学的原理で確かめる者などいないように、絵画もまた規則によらず感じ分けられると言う。ヒュームは「趣味の基準」を、時代と場所を超えて永く賞賛されてきたものの経験的調査に求める。バークは、感官と構想力の土台は万人に共通だとして、より確信をもって趣味の基準を立てようとする。ハチスンは美の把握を、特別な内的感官による直接的なものとした。そこには一方で「心に語らせよ」という自由、他方でアカデミーの規則という、解消されない緊張がある。ロジェ・ド・ピールは過去の巨匠に点数をつけ、ラファエロとルーベンスが65点で並んだ。',
          en: 'The 17th–18th centuries were shaped by the opposition of reason and taste. Dubos speaks of a sixth sense: no one reasons geometrically about whether a ragout is good, and the same goes for paintings. Hume seeks a standard of taste in an empirical survey of what has pleased durably. Burke, more confident, grounds taste in powers common to all. Hutcheson posits a special inner sense. Throughout runs an unresolved tension between “let the heart speak” and the rules of the academy — Roger de Piles even graded the old masters, Raphael and Rubens tying at 65.' },
        quote: { text: 'Do we ever reason, in order to know whether a ragoo be good or bad …?', ref: 'Dubos (tr. Nugent 1748) · Harries p.52' },
        terms: ['geschmack'] },
      { id: 'l4s2', title: { ja: '第一契機 ― 関心とは何か', en: 'The first moment: what is interest?' }, pages: '50, 55–58',
        body: {
          ja: '第一契機の結論はこうである。趣味とは、対象を一切の関心を欠いた適意・不適意によって判定する能力であり、その適意の対象が「美しい」と呼ばれる。では関心とは何か。カントによれば、それは対象の「実在」の表象と結びついた適意であり、つねに欲求能力に関係する。快適なものは感覚を介して同種の対象への欲望を呼び起こし、われわれを「楽しませる」。善いものは理性による実践的な適意であり、やはり対象や行為の実在へと向かう。これに対して趣味判断は「単に観照的」であり、対象の実在には無頓着である。Harries の要約では、決定的な差は、一方が人間の内に中心をもち、他方が対象の実在に依存するという点にある。',
          en: 'The first moment concludes: taste is the ability to judge an object by a liking or disliking devoid of all interest; the object of such liking is called beautiful. Interest is the liking connected with the presentation of an object’s existence and always refers to the power of desire. The agreeable arouses desire and gratifies us; the good is a practical liking aimed at the existence of an object or act. A judgment of taste is merely contemplative, indifferent to existence. In Harries’ gloss, the key difference is that one has its center within the human being, the other depends on the existence of an object.' },
        quote: { text: 'Taste is the ability to judge an object, or a way of presenting it, by means of a liking or disliking devoid of all interest. The object of such a liking is called beautiful.', ref: 'Pluhar 53 · Harries p.50' },
        terms: ['interesse', 'wohlgefallen', 'angenehm', 'gut', 'schoen'] },
      { id: 'l4s3', title: { ja: '距離 ― 水に映る橋、ハムとワイン', en: 'Distance: a bridge in the water, ham and wine' }, pages: '58–60',
        body: {
          ja: '美しいものを味わうとき、われわれはそれを貪ろうとせず、在るがままにさせ、距離を保つ。中国風の橋は静かな池に映るとき、かえって美しさを増す。虹も同じである。逆に、オランダの静物画のハムと赤ワインを見て空腹と渇きを覚えたなら、美的観照者としては失敗している。Harries はここにブーローの「心的距離」の先取りを見、デュシャンのレディメイドやダントーの「ありふれたものの変容」へと話をつなぐ。さらに、カントにとって重要なのは形式であって物質的存在ではないから、レンブラントの素描の原画と精巧な複製との差は、純粋に美的な観点からはほとんど問題にならない。ベンヤミンが言う「アウラ」は、作品をカント的な美的対象とみなした時点ですでに失われている、と Harries は示唆する。',
          en: 'In enjoying the beautiful we do not want to devour it; we let it be. A Chinese bridge mirrored in a quiet pond becomes more beautiful, as does a rainbow. If a Dutch still life of ham and red wine makes you hungry and thirsty, you have failed as an aesthetic observer. Harries sees here an anticipation of Bullough’s “psychical distance,” and links it to Duchamp’s ready-mades and Danto’s “transfiguration of the commonplace.” Since form, not material existence, matters, original versus excellent copy of a Rembrandt drawing hardly matters aesthetically — the “aura” Benjamin mourns is lost already.' },
        quote: { text: 'A judgment of taste, on the other hand, is merely contemplative, i.e., it is a judgment that is indifferent to the existence of the object …', ref: 'Pluhar 51 · Harries p.57' },
        terms: ['interesse'] },
      { id: 'l4s4', title: { ja: '第二契機 ― 普遍的な声と共通感覚', en: 'The second moment: universal voice and common sense' }, pages: '60–63',
        body: {
          ja: '第二契機によれば、美しいものとは「概念なしに普遍的に適意を与えるもの」である。もし美と快適が同じなら「趣味について議論しても無駄だ」という結論は避けられない。だが美感的判断を下すとき、われわれは万人の同意を要求し、あたかも「普遍的な声」で語る。この判断はつねに「いま見ているこれ」についての単称判断であり、公共的に提示できる根拠をもたない。それでも同意を要求できるのは、その根が判定者自身の{構想力|こうそうりょく}と{悟性|ごせい}の自由な遊動にあり、これらの能力が経験を可能にする条件として万人に共通だからである。第四契機はこの共通の根拠を「共通感覚」と呼ぶ。',
          en: 'The second moment: the beautiful is what pleases universally without a concept. If beauty and agreeableness were one, there would be no disputing about taste. Yet in judging aesthetically we demand everyone’s agreement, speaking as if with a universal voice. The judgment is singular — about this thing now — and has no publicly exhibitable ground. We may still demand assent because it is rooted in the free play of imagination and understanding, powers common to all as conditions of experience. The fourth moment calls this shared ground a common sense.' },
        quote: { text: '… nothing is postulated in a judgment of taste except such a universal voice about a liking unmediated by concepts.', ref: 'Pluhar 60 · Harries p.61' },
        terms: ['stimme', 'freiesspiel', 'gemeinsinn', 'einbildungskraft', 'verstand'] },
    ] },

  { id: 'l5', no: 5, open: true, wing: 'beauty', pages: '64–82',
    title: { ja: '合理論への批判 ― 自由美と付属美', en: 'Kant’s Critique of Rationalism' },
    lead: { ja: '美は「混乱して思考された完全性」なのか。バウムガルテンへの批判から、自由美・付属美・美の理想へ。', en: 'Is beauty “perfection thought confusedly”? From the critique of Baumgarten to free beauty, adherent beauty and the ideal.' },
    sections: [
      { id: 'l5s1', title: { ja: '道徳的誤謬 ― 美と善の混同', en: 'The moral fallacy' }, pages: '64–66',
        body: {
          ja: '人間が自然に属する存在であると同時に理性的存在でもある以上、関心も二重である。美を快適と混同するのが「快楽主義的誤謬」なら、美を善と混同するのは「道徳的誤謬」である。ヴィンケルマンが「高貴な単純と静かな偉大」を語り、アングルが線描と古典の伝統を道徳の擁護と重ね、トルストイが『芸術とは何か』で道徳主義的芸術観を説くとき、作品はそれ自体で報われる経験ではなく、行為への誘因、市民教育の道具になる。カントは言う――あるものを善いとみなすには、それが何であるべきかの概念を知っていなければならない。だが花や自由な素描、葉飾りと呼ばれる目的もなく絡みあう線は、何も意味せず、どんな概念にも依存しないのに、気に入る。',
          en: 'Since human beings belong both to nature and to reason, interest is twofold. Confusing the beautiful with the agreeable is the hedonistic fallacy; confusing it with the good, the moral fallacy — Winckelmann’s “noble simplicity and quiet grandeur,” Ingres’ linearism as morality, Tolstoy’s What is Art?. Art then becomes an incentive to action, a tool of civic education. Kant: to find something good I must know what it is meant to be; but flowers, free designs, lines aimlessly intertwined called foliage, mean nothing, depend on no concept — and yet we like them.' },
        quote: { text: 'Flowers, free designs, lines aimlessly intertwined and called foliage: these have no significance, depend on no determinate concept; and yet we like them.', ref: 'Pluhar 48–49 · Harries p.65' },
        terms: ['gut', 'schoen'] },
      { id: 'l5s2', title: { ja: '完全性ではない ― バウムガルテン批判', en: 'Not perfection: against Baumgarten' }, pages: '65–68',
        body: {
          ja: '客観的合目的性には、外的なもの（有用性）と内的なもの（完全性）がある。有用性に基づく適意は直接的な適意ではないから、美の根拠にはならない。完全性は美という述語に近く、だからこそ「高名な哲学者たち」――バウムガルテンとマイアー――は美を「混乱して思考された完全性」と同一視した。だがカントにとって趣味判断は主観的根拠に基づく美感的判断であり、対象についていかなる認識も、混乱した認識すらも与えない。もし美が判明でない完全性の概念にすぎないなら、趣味判断は善の判断と同じく認識判断になってしまう。Harries によれば、abcd を完全に説明する A が見つかった瞬間、心はもはや自由を感じず、作品は汲み尽くしえないものではなくなる。マクリーシュの言う「詩は意味するのではなく、在るべきだ」。',
          en: 'Objective purposiveness is extrinsic (utility) or intrinsic (perfection). Liking based on utility is not direct, so it cannot ground beauty. Perfection is closer, which is why “philosophers of repute” (Baumgarten, Meier) identified beauty with perfection thought confusedly. For Kant a judgment of taste rests on subjective grounds and provides no cognition of the object, not even a confused one; otherwise it would be a cognitive judgment like a judgment of the good. Harries: once an A is found that fully accounts for a, b, c, d, the mind no longer feels free and the work is no longer inexhaustible. “A poem should not mean, but be.”' },
        quote: { text: '… an aesthetic judgment is unique in kind and provides absolutely no cognition (not even a confused one) of the object; only a logical judgment does that.', ref: 'Pluhar 74–75 · Harries p.68' },
        terms: ['vollkommenheit', 'nuetzlichkeit', 'analogon', 'zmozw'] },
      { id: 'l5s3', title: { ja: '自由美と付属美', en: 'Free and adherent beauty' }, pages: '68–76',
        body: {
          ja: '付属美は、対象が何であるべきかという概念を前提とし、自由美はそれを前提としない。花は自由な自然美である。植物学者はそれが生殖器官だと知っているが、趣味によって判定するときにはその自然目的を顧みない。オウム、ハチドリ、極楽鳥、海の甲殻類、ア・ラ・グレック文様、壁紙の葉飾り、主題のない幻想曲、歌詞のない音楽も自由美である。これに対して人間、建物（教会・宮殿・武器庫・あずまや）、馬の美は付属美にとどまる。教会でなければ付け加えられた装飾も、人間でなければ施せたニュージーランドの入れ墨風の曲線もある。Harries は、ここで装飾と音楽が名指されていることに、20世紀絵画が再現から解放されていく道筋を見る。他方で彼は、美と愛を切り離すカントに、ニーチェの皮肉（ピュグマリオン）とクセノフォン『饗宴』の美――夜に灯る光のように眼を引きつけ、魂をあやしく揺さぶるもの――を対置する。',
          en: 'Adherent beauty presupposes a concept of what the thing is meant to be; free beauty does not. Flowers are free natural beauties — even the botanist ignores their reproductive purpose when judging by taste. Parrots, hummingbirds, birds of paradise, crustaceans, designs à la grecque, foliage on wallpaper, fantasias, music without words: free beauties. Human beings, buildings (church, palace, armory, summer-house) and horses: adherent beauty. Harries sees in the choice of ornament and music the path by which 20th-century painting freed itself from representation — and sets Nietzsche’s Pygmalion jibe and Xenophon’s Symposium against Kant’s divorce of beauty from love.' },
        quote: { text: 'Flowers are free natural beauties. Hardly anyone apart from the botanist knows what sort of thing a flower is [meant] to be …', ref: 'Pluhar 76 · Harries p.69' },
        terms: ['freieschoenheit', 'anhaengend'] },
      { id: 'l5s4', title: { ja: '美の理想と規準理念', en: 'The ideal of beauty and the standard idea' }, pages: '76–82',
        body: {
          ja: '自由美が未来を指すなら、§17の「美の理想」は過去――ヴィンケルマン――を指す。美しい花や家具や眺めの理想は考えられない。理想を許すのは、自分の目的を理性によって自ら規定しうる人間だけである。美の理想には二つの要素がある。一つは「美感的規準理念」――個体たちの多様な直観のあいだに漂う種全体の像で、ポリュクレイトスのドリュフォロス像が「規準」と呼ばれたように、種の正しい呈示を示す。ただし規準理念は特定の特徴を含みえない。もう一つは、人間性の目的を形姿判定の原理とする「理性理念」であり、理想は道徳的なものの可視的表現のうちに成り立つ。第三契機の結びでカントは、美しい対象と美しい眺めを区別する。暖炉の炎やせせらぎの移ろう形は美ではないが、構想力の自由な遊動を保つがゆえに魅了する。',
          en: 'If free beauty points forward, the ideal of beauty (§17) points back to Winckelmann. An ideal of beautiful flowers, furniture or views is unthinkable; only man, who determines his purposes by reason, admits of one. The ideal has two components: the aesthetic standard idea — the image for the entire kind hovering among individuals, “the rule,” like Polyclitus’ Doryphorus, containing no specific characteristics — and the rational idea, making humanity’s purposes the principle for judging the figure. The ideal consists in the visible expression of the moral. Finally Kant distinguishes beautiful objects from beautiful views: the flames in a fireplace or a rippling brook are not beauties but charm the imagination by sustaining its free play.' },
        quote: { text: 'It is man, alone among all objects in the world, who admits of an ideal of beauty …', ref: 'Pluhar 80–81 · Harries p.79' },
        terms: ['normalidee', 'ideal', 'freiesspiel'] },
    ] },

  { id: 'l6', no: 6, open: false, wing: 'sublime', title: { ja: '崇高', en: 'The Sublime' }, pages: '83–98' },
  { id: 'l7', no: 7, open: false, wing: 'art', title: { ja: '共通感覚としての趣味', en: 'Taste as a Sensus Communis' }, pages: '99–116' },
  { id: 'l8', no: 8, open: false, wing: 'art', title: { ja: '趣味・芸術・天才', en: 'Taste, Art, and Genius' }, pages: '117–132' },
  { id: 'l9', no: 9, open: false, wing: 'art', title: { ja: '美しい芸術の区分', en: 'The Division of the Fine Arts' }, pages: '133–148' },
  { id: 'l10', no: 10, open: false, wing: 'art', title: { ja: '道徳性の象徴としての美', en: 'The Beautiful as Symbol of the Good' }, pages: '149–160' },
  { id: 'l11', no: 11, open: false, wing: 'garden', title: { ja: '自然の不可解さ', en: 'The Incomprehensibility of Nature' }, pages: '161–171' },
  { id: 'l12', no: 12, open: false, wing: 'garden', title: { ja: '目的論的判断力の弁証論', en: 'Dialectic of Teleological Judgment' }, pages: '172–188' },
  { id: 'l13', no: 13, open: false, wing: 'garden', title: { ja: '科学と神学のあいだの目的論', en: 'Teleology Between Science and Theology' }, pages: '189–203' },
];

// 第1・2・6〜13講は js/lec/ の各ファイルで定義し、ここで差し替える
export const LECTURES = BASE_LECTURES.map(l => EXTRA.find(x => x.lecture.id === l.id)?.lecture ?? l);

export const LECTURE_BY_ID = Object.fromEntries(LECTURES.map(l => [l.id, l]));
export const SECTION_BY_ID = Object.fromEntries(LECTURES.flatMap(l => (l.sections || []).map(s => [s.id, { ...s, lec: l.id }])));
