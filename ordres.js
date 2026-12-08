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

  const common = [...introduction.course.skills, ...skills];
  const thematic = {...introduction.course,id:'alex-ensembles-ordonnes-treillis',title:'Ensembles ordonnés et treillis',
    description:'Des ordres partiels au treillis des idéaux, avec exercices d’examen et un problème de synthèse.',skills:common};
  const basics = catalogue.find(({course}) => course.id === 'alex-ensembles');
  const math = {...thematic,id:'alex-mathematiques',title:'Mathématiques',
    description:'Le premier bloc relie les ensembles aux ordres partiels et aux treillis.',
    skills:[...basics.course.skills, ...common.map(item => item.id === 'alex-ordre-partiel'
      ? {...item, prerequisites:['alex-inclusion']} : item)]};
  return [{course:thematic,exercises},{course:math,exercises:[...basics.exercises,...exercises]}];
})();
catalogue.push(...ordresPilote);
