'use strict';

const ordresPilote = (() => {
  const introduction = catalogue.find(({course}) => course.id === 'alex-ordres');
  const id = name => 'alex-pilote-' + name;
  const order = ['alex-ordre-partiel'];
  const skill = (name, title, prerequisites, description, examples, counterexamples, proof = '', diagram) => ({
    id:id(name), title, prerequisites, description,
    lesson:{kind:proof ? 'theoreme' : 'definition', examples, counterexamples, proof, ...(diagram ? {diagram} : {})}
  });
  const skills = [
    skill('couverture','Relation de couverture',order,
      'Dans un poset, y couvre x si x < y et s’il n’existe aucun z tel que x < z < y. On note parfois x ⋖ y.',
      'Pour l’inclusion sur les parties de {1,2}, {1} couvre ∅.',
      '{1,2} ne couvre pas ∅ : {1} est entre les deux.','','losange'),
    skill('ideal','Idéal d’ordre',order,
      'Un idéal d’ordre I est une partie stable par descente : si y ∈ I et x ≤ y, alors x ∈ I. L’ensemble vide est autorisé.',
      'Dans le losange des parties de {1,2}, {∅,{1},{2}} est un idéal.',
      'La partie {{1},{2}} est une antichaîne, mais elle n’est pas un idéal : elle omet ∅.','','losange'),
    skill('extension','Extension linéaire',order,
      'Une extension linéaire d’un ordre partiel ≤ est un ordre total sur le même ensemble qui contient toutes les comparaisons de ≤. Sur un ensemble fini, on peut la décrire par une liste des éléments.',
      'Dans le losange, la liste ∅, {2}, {1}, {1,2} est une extension linéaire.',
      'Une liste qui place {1,2} avant {1} contredit l’inclusion.','','losange'),
    skill('treillis','Treillis',order,
      'Un treillis est un poset dans lequel toute paire x,y possède une plus grande borne inférieure x ∧ y et une plus petite borne supérieure x ∨ y.',
      'Dans un ensemble de parties ordonné par inclusion, x ∧ y est l’intersection et x ∨ y est l’union.',
      'Deux éléments incomparables sans borne supérieure commune forment un poset qui n’est pas un treillis.','','losange'),
    skill('treillis-ideaux','Treillis distributif des idéaux d’ordre',[id('ideal'),id('treillis')],
      'Pour tout poset P, ses idéaux d’ordre, ordonnés par inclusion, forment un treillis distributif. Dans ce treillis, l’infimum est l’intersection et le supremum est l’union. La distributivité signifie que ces deux opérations se distribuent l’une sur l’autre.',
      'Une chaîne a < b possède les idéaux ∅, {a}, {a,b}. Leur inclusion forme une chaîne à trois éléments.',
      'Si on exige qu’un idéal soit non vide, deux singletons formés d’éléments minimaux différents peuvent ne plus avoir d’infimum.',
      'L’intersection d’idéaux est stable par descente, car un élément sous un élément commun appartient à chacun. L’union aussi, car un élément de l’union appartient à au moins un des idéaux, qui contient tous les éléments situés sous lui. Par inclusion, l’intersection est la plus grande borne inférieure et l’union la plus petite borne supérieure. Les deux lois distributives suivent des identités usuelles entre intersection et union.')
  ];
  const exercises = introduction.exercises.slice();
  function exercise(name, suffix, title, prompt, solution) {
    exercises.push({id:id('ex-' + name + '-' + suffix),skillId:id(name),title,prompt,solution,kind:'fixed',version:'v1',variants:[]});
  }

  exercise('couverture','1','Tracer un diagramme de Hasse',
    'Trace le diagramme de divisibilité sur {1,2,3,4,6,12}. Détermine toutes les relations de couverture.',
    'Les arêtes montantes sont 1–2, 1–3, 2–4, 2–6, 3–6, 4–12 et 6–12. On omet par exemple 2–12, car 4 est intermédiaire. Chaque arête correspond à une divisibilité sans intermédiaire dans l’ensemble.');
  exercise('couverture','2','Examen · Couvertures et produit',
    'Dans le produit de deux posets, muni de l’ordre coordonnée par coordonnée, caractérise les couvertures et démontre ta réponse.',
    'Une couverture change exactement une coordonnée, selon une couverture dans son poset. Si les deux changent, mélanger l’ancienne première coordonnée et la nouvelle seconde donne un intermédiaire strict. Si une seule change sans être une couverture, un intermédiaire dans cette coordonnée donne un intermédiaire dans le produit. Réciproquement, avec une seule coordonnée qui change, tout intermédiaire doit garder l’autre fixe, ce qui contredit la couverture dans la coordonnée variable.');
  exercise('ideal','1','Énumérer les idéaux du losange',
    'Énumère tous les idéaux du poset des parties de {1,2}.',
    'En notant 0 = ∅, a = {1}, b = {2}, 1 = {1,2}, on obtient ∅, {0}, {0,a}, {0,b}, {0,a,b} et {0,a,b,1}. Tout idéal non vide contient 0. Un idéal qui contient 1 contient tout, et sinon on peut inclure a et b indépendamment.');
  exercise('ideal','2','Examen · Idéaux et antichaînes',
    'Pour un poset fini, démontre que les idéaux sont en bijection avec les antichaînes. Traite le cas vide et indique où la finitude intervient.',
    'Envoie I sur l’ensemble de ses éléments maximaux, une antichaîne. L’inverse envoie A sur la réunion des ensembles ↓a = {x : x ≤ a}, pour a ∈ A. Dans un idéal fini, chaque élément est sous un maximal : on peut monter tant qu’un élément plus grand existe, et la montée s’arrête. Donc l’idéal est reconstruit. Dans ↓A, tout maximal appartient à A et chaque a ∈ A est maximal, car une comparaison avec un autre membre de A violerait l’antichaîne. Le vide correspond au vide.');
  exercise('extension','1','Compter par récurrence',
    'Pour un poset fini non vide P, établis une récurrence pour le nombre d’extensions linéaires, puis calcule-le pour le losange.',
    'Le premier élément d’une extension est minimal. Pour chaque minimal m, retirer m donne une bijection avec les extensions du poset induit P privé de m. On additionne donc ces nombres, avec une extension pour le poset vide. Dans le losange, le bas et le haut sont imposés, les deux éléments médians sont permutables, d’où deux extensions.');
  exercise('extension','2','Examen · Entrelacer deux chaînes',
    'Deux chaînes de longueurs p et q (en nombre d’éléments) sont disjointes et leurs éléments sont incomparables d’une chaîne à l’autre. Dénombre leurs extensions linéaires.',
    'Choisir les p positions de la première chaîne parmi p+q suffit. Chacune des chaînes s’y insère dans son ordre imposé. Ce procédé est bijectif, donc le résultat est le coefficient binomial (p+q parmi p).');
  exercise('treillis','1','Diviseurs et treillis',
    'Montre que les diviseurs positifs de n, ordonnés par divisibilité, forment un treillis et identifie les deux opérations.',
    'Le PGCD est un diviseur de n et tout diviseur commun le divise. Le PPCM divise n, puisque n est un multiple commun, et il divise tout multiple commun. Ils sont donc respectivement l’infimum et le supremum.');
  exercise('treillis','2','Examen · Un maximum ne suffit pas',
    'Construis un poset fini avec un plus petit et un plus grand élément qui ne soit pas un treillis. Justifie l’échec.',
    'Prends six éléments 0,a,b,c,d,1. Place 0 sous tout et 1 au-dessus de tout, a et b incomparables, c et d incomparables, et a,b sous c,d. Les bornes supérieures communes de a,b sont c,d,1. Aucune n’est la plus petite, car c et d sont incomparables.');
  exercise('treillis-ideaux','1','Examen · Idéaux d’une union disjointe',
    'Si P est la réunion de deux posets P₁,P₂ sans comparaisons entre les deux, montre que son treillis d’idéaux est isomorphe au produit de leurs treillis d’idéaux.',
    'L’application I ↦ (I ∩ P₁,I ∩ P₂) a pour inverse (I₁,I₂) ↦ I₁ ∪ I₂. Sans comparaison croisée, cette union est stable par descente. L’inclusion se vérifie coordonnée par coordonnée, et intersections et unions aussi.');
  exercise('treillis-ideaux','2','Synthèse · Reconstruire un poset à partir de ses idéaux',
    'Durée indicative : 60 min · Barème sur 20. Soit P fini et J(P) son treillis d’idéaux.\n\n1. (4 pts) Montre que x ↦ ↓x est un plongement pour l’ordre.\n2. (6 pts) Pour I non vide, montre que I est la réunion des ↓m, avec m maximal dans I.\n3. (7 pts) Caractérise les idéaux non vides qui ne sont pas réunion de deux idéaux strictement plus petits.\n4. (3 pts) Déduis comment reconstruire P si on connaît seulement le treillis J(P).',
    '1. Si x ≤ y, ↓x ⊆ ↓y. Réciproquement x ∈ ↓x, donc l’inclusion donne x ≤ y.\n2. Tout élément de I se trouve sous un maximal de I par finitude, et chaque ↓m est inclus dans I par stabilité.\n3. Si I = ↓x et I = A ∪ B, x appartient à A ou B, et celui qui le contient est tout I. Si I a au moins deux maximaux, isole l’un d’eux et prends d’un côté son idéal principal, de l’autre l’union des idéaux principaux des autres maximaux. Les deux sont strictement inclus dans I parce que les maximaux sont incomparables. Par 2, un seul maximal équivaut à être principal.\n4. Sélectionne les éléments non nuls du treillis qui ne sont pas le supremum de deux éléments strictement inférieurs, et conserve leur ordre. Par 1 et 3, ce poset est isomorphe à P.');

  skills.push(
    skill('ideal-principal','Idéal d’ordre principal',[id('ideal')],
      'Pour x ∈ P, l’idéal principal engendré par x est ↓x = {y ∈ P : y ≤ x}. Il possède un plus grand élément, x.',
      'Dans ℕ muni de la divisibilité et restreint aux entiers strictement positifs, ↓6 = {1,2,3,6}.',
      'Pour l’ordre usuel sur ℤ, ℤ est un idéal de lui-même sans plus grand élément. Il n’est donc pas principal.'),
    skill('join-irreductible','Élément sup-irréductible',[id('treillis')],
      'Dans un treillis de plus petit élément 0, j est sup-irréductible si j ≠ 0 et si j = a ∨ b implique j = a ou j = b.',
      'Les singletons sont sup-irréductibles dans un ensemble de parties ordonné par inclusion.',
      'Dans ce même treillis, {1,2} est la réunion stricte de {1} et {2}.'),
    skill('decomposition-finie','Décomposition en éléments sup-irréductibles',[id('join-irreductible')],
      'Dans un treillis fini non vide, tout élément x est le supremum des éléments sup-irréductibles situés sous x. Le supremum vide est le plus petit élément.',
      'Dans le treillis des diviseurs de 12, 12 = 4 ∨ 3 : le supremum est le PPCM.',
      'Dans [0,1] muni de l’ordre usuel, tous les x > 0 sont sup-irréductibles. Ce cas infini vérifie encore la conclusion. En revanche, dans le treillis des ouverts de ℝ, tout ouvert non vide U se décompose strictement en U ∖ {a} et U ∖ {b}, avec a,b distincts dans U. Il n’y a aucun ouvert sup-irréductible.',
      'Raisonnons par induction sur le nombre d’éléments ≤ x. Si x = 0 ou si x est sup-irréductible, le résultat est immédiat. Sinon x = a ∨ b avec a,b < x. Par induction a et b sont des suprema d’éléments sup-irréductibles sous x. Leur réunion fournit une famille de supremum x. Ajouter les autres sup-irréductibles sous x ne change pas ce supremum.'),
    skill('join-premier','Sup-irréductibilité et primauté distributive',[id('join-irreductible')],
      'Dans un treillis distributif ayant un 0, tout sup-irréductible j est sup-premier : si j ≤ a ∨ b, alors j ≤ a ou j ≤ b.',
      'Un singleton inclus dans A ∪ B est inclus dans A ou dans B.',
      'Dans le treillis à cinq éléments M₃, les trois éléments médians sont incomparables et le supremum de deux distincts vaut 1. Chacun est sup-irréductible, mais est sous le supremum des deux autres sans être sous aucun des deux.',
      'Si j ≤ a ∨ b, alors j = j ∧ (a ∨ b) = (j ∧ a) ∨ (j ∧ b). Par sup-irréductibilité, j égale l’un des deux termes, ce qui donne l’inégalité voulue.'),
    skill('birkhoff','Théorème de représentation de Birkhoff',
      [id('decomposition-finie'),id('join-premier'),id('treillis-ideaux'),id('ideal-principal')],
      'Soit L un treillis distributif fini non vide. Soit P le poset des éléments sup-irréductibles de L, avec l’ordre induit. L’application x ↦ {j ∈ P : j ≤ x} est un isomorphisme de treillis de L sur J(P), le treillis des idéaux d’ordre de P.',
      'Dans le treillis des diviseurs positifs de 12, les sup-irréductibles sont 2, 4 et 3. Leur seul ordre strict est 2 < 4. Le diviseur 6 correspond à {2,3}.',
      'M₃ ne peut pas être isomorphe à un treillis d’idéaux : ces derniers sont distributifs, alors que dans M₃, pour trois éléments médians distincts a,b,c, a ∧ (b ∨ c) = a et (a ∧ b) ∨ (a ∧ c) = 0.',
      'L’image Φ(x) est stable par descente dans P. Si x ≤ y, alors Φ(x) ⊆ Φ(y). Réciproquement, la décomposition finie donne x = ⋁Φ(x) et y = ⋁Φ(y), donc l’inclusion implique x ≤ y. Pour un idéal I de P, pose x = ⋁I. On a I ⊆ Φ(x). Si j ∈ Φ(x) et I est non vide, la primauté, itérée sur le supremum fini, donne j ≤ i pour un i ∈ I. La stabilité par descente donne j ∈ I. Si I est vide, x = 0 et aucun j ≠ 0 n’est sous x. Ainsi Φ(x) = I. C’est un isomorphisme d’ordres, donc il préserve les infima et suprema, qui sont caractérisés par l’ordre.')
  );

  exercise('ideal-principal','1','Reconnaître un idéal principal',
    'Soit I un idéal d’ordre. Démontre qu’il est principal si et seulement s’il possède un plus grand élément.',
    'Si I = ↓x, son plus grand élément est x. Réciproquement, si x est le plus grand de I, alors I ⊆ ↓x par définition et ↓x ⊆ I par stabilité.');
  exercise('join-irreductible','1','Identifier les sup-irréductibles des diviseurs',
    'Détermine les sup-irréductibles du treillis des diviseurs de n ≥ 1.',
    'Ce sont les puissances pᵏ, avec k ≥ 1 et pᵏ divisant n. Dans une décomposition pᵏ = PPCM(a,b), les deux diviseurs sont des puissances de p et l’un possède l’exposant k. Un diviseur comportant au moins deux facteurs premiers distincts est le PPCM strict de sa composante en l’un des premiers et de sa composante complémentaire. Le diviseur 1 est le plus petit élément et est exclu.');
  exercise('join-irreductible','2','Examen · Une seule couverture inférieure',
    'Dans un treillis fini, montre que j est sup-irréductible exactement lorsqu’il couvre un unique élément.',
    'Si j couvre un seul élément c, tout a < j est sous c : parmi les éléments entre a et j, choisis un maximal strictement sous j. Ainsi a ∨ b ≤ c < j pour a,b < j. Réciproquement, j ≠ 0 couvre au moins un élément. S’il en couvrait deux distincts a,b, ils seraient incomparables. Leur supremum est ≤ j et strictement au-dessus de a. Comme j couvre a, ce supremum vaut j, contradiction.');
  exercise('decomposition-finie','1','Examen · La décomposition n’implique pas la distributivité',
    'Vérifie le théorème de décomposition dans M₃ et explique ce que cet exemple montre.',
    'Les trois éléments médians sont sup-irréductibles. Le sommet est le supremum de deux éléments médians distincts (et des trois), le bas est le supremum vide. La décomposition vaut sans distributivité, et une écriture comme supremum de sup-irréductibles peut être non unique.');
  exercise('join-premier','1','Examen · Réduction à une famille finie',
    'Soit j sup-premier et non nul. Prouve que j ≤ ⋁S, pour S fini, implique j ≤ s pour un s ∈ S.',
    'Si S est vide, ⋁S = 0 et l’hypothèse est impossible. Pour un singleton, le résultat est immédiat. Sinon sépare un élément s₀ : par primauté, j ≤ s₀ ou j ≤ ⋁(S privé de s₀). Applique alors l’induction.');
  exercise('birkhoff','1','Calculer la représentation d’un diviseur',
    'Dans le treillis des diviseurs de 72 = 2³·3², donne le poset des sup-irréductibles et l’idéal qui représente 36.',
    'Les deux chaînes sont 2 < 4 < 8 et 3 < 9, sans comparaisons croisées. Pour 36 = 2²·3², l’idéal est {2,4,3,9}.');
  exercise('birkhoff','2','Synthèse · Homomorphismes vers le treillis à deux éléments',
    'Durée indicative : 45 min · Barème sur 20. Soit L un treillis distributif fini non vide. On considère les applications h de L vers {0,1} qui préservent ∨, ∧, le plus petit et le plus grand élément.\n\n1. (6 pts) Montre que, si un tel h existe, F = {x : h(x)=1} possède un plus petit élément j ≠ 0.\n2. (6 pts) Montre que j est sup-premier.\n3. (5 pts) Établis une bijection entre ces applications et les sup-irréductibles de L.\n4. (3 pts) Combien d’applications obtient-on dans le treillis des diviseurs de 72 ?',
    '1. F contient le sommet et omet le bas par les hypothèses. Il est stable par infimum binaire. Comme F est fini et non vide, j = ⋀F appartient à F et en est le plus petit. De plus h est croissante : x ≤ y implique x ∨ y = y, donc h(x) ≤ h(y). Ainsi h(x)=1 équivaut à j ≤ x.\n2. Si j ≤ a ∨ b, h(a ∨ b)=1. Comme h préserve ∨, h(a)=1 ou h(b)=1, ce qui donne la primauté.\n3. Un élément non nul sup-premier est sup-irréductible : si j = a ∨ b, la primauté donne j ≤ a ou j ≤ b et l’inégalité inverse suit de l’égalité. Réciproquement, un sup-irréductible est sup-premier par distributivité. Pour un tel j, définis h(x)=1 si j ≤ x et 0 sinon. La primauté assure la préservation du supremum et la définition de l’infimum assure celle de ∧. Le bas et le sommet sont préservés puisque j ≠ 0 et j ≤ 1. Les constructions sont inverses. Si L est réduit à un élément, aucun h ni aucun j n’existe.\n4. Cinq : 2, 4, 8, 3 et 9 fournissent chacun une application.');

  const common = [...introduction.course.skills, ...skills];
  const thematic = {...introduction.course,id:'alex-ensembles-ordonnes-treillis',title:'Ensembles ordonnés et treillis',
    description:'Des ordres partiels au théorème de Birkhoff, avec exercices d’examen et deux problèmes de synthèse.',skills:common};
  const basics = catalogue.find(({course}) => course.id === 'alex-ensembles');
  const math = {...thematic,id:'alex-mathematiques',title:'Mathématiques',
    description:'Le premier bloc relie les ensembles aux ordres partiels et aux treillis.',
    skills:[...basics.course.skills, ...common.map(item => item.id === 'alex-ordre-partiel'
      ? {...item, prerequisites:['alex-inclusion']} : item)]};
  return [{course:thematic,exercises},{course:math,exercises:[...basics.exercises,...exercises]}];
})();
catalogue.push(...ordresPilote);
