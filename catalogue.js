'use strict';

const catalogue = [
  {
    "course": {
      "type": "alexandria.parcours",
      "schema": 1,
      "id": "alex-ordres",
      "title": "Premiers pas en théorie des ordres",
      "discipline": "Mathématiques",
      "description": "Des relations d’ordre aux éléments minimaux et au plus petit élément.",
      "skills": [
        {
          "id": "alex-ordre-partiel",
          "title": "Ordre partiel",
          "description": "Une relation ≤ sur E est un ordre partiel si elle est réflexive (x ≤ x), antisymétrique (x ≤ y et y ≤ x impliquent x = y) et transitive (x ≤ y et y ≤ z impliquent x ≤ z).",
          "prerequisites": [],
          "lesson": {
            "kind": "definition",
            "examples": "L’inclusion sur les parties d’un ensemble est réflexive, antisymétrique et transitive.",
            "counterexamples": "Sur ℤ, la relation « avoir la même parité » n’est pas antisymétrique : 0 et 2 sont distincts et reliés dans les deux sens.",
            "proof": ""
          }
        },
        {
          "id": "alex-ordre-total",
          "title": "Ordre total",
          "description": "Un ordre partiel est total si, pour tout x et y, x ≤ y ou y ≤ x.",
          "prerequisites": [
            "alex-ordre-partiel"
          ],
          "lesson": {
            "kind": "definition",
            "examples": "L’ordre usuel sur ℤ est total.",
            "counterexamples": "Dans les parties de {1,2} ordonnées par inclusion, {1} et {2} sont incomparables.",
            "proof": ""
          }
        },
        {
          "id": "alex-element-minimal",
          "title": "Élément minimal",
          "description": "Un élément m est minimal si x ≤ m implique x = m.",
          "prerequisites": [
            "alex-ordre-partiel"
          ],
          "lesson": {
            "kind": "definition",
            "examples": "Dans {2,3,6} ordonné par divisibilité, 2 et 3 sont minimaux.",
            "counterexamples": "Dans ce même ensemble, 6 n’est pas minimal car 2 divise 6 et 2 ≠ 6.",
            "proof": ""
          }
        },
        {
          "id": "alex-plus-petit",
          "title": "Plus petit élément",
          "description": "Un élément p est le plus petit si p ≤ x pour tout x de l’ensemble.",
          "prerequisites": [
            "alex-ordre-partiel"
          ],
          "lesson": {
            "kind": "definition",
            "examples": "Pour la divisibilité sur {1,2,3}, 1 est le plus petit.",
            "counterexamples": "Dans {2,3,6} ordonné par divisibilité, aucun élément ne divise à la fois 2 et 3.",
            "proof": ""
          }
        },
        {
          "id": "alex-unicite-plus-petit",
          "title": "Unicité du plus petit élément",
          "description": "Dans un ensemble partiellement ordonné, il existe au plus un plus petit élément.",
          "prerequisites": [
            "alex-plus-petit"
          ],
          "lesson": {
            "kind": "theoreme",
            "examples": "Dans ℕ = {0,1,2,…}, 0 est le seul plus petit élément.",
            "counterexamples": "L’énoncé analogue pour les éléments minimaux est faux. Pour la divisibilité sur {2,3,6}, 2 et 3 sont tous deux minimaux.",
            "proof": "Si p et q sont tous deux plus petits, alors p ≤ q puisque p est plus petit, et q ≤ p puisque q est plus petit. L’antisymétrie donne p = q."
          }
        }
      ]
    },
    "exercises": [
      {
        "id": "alex-ex-ordre-partiel",
        "skillId": "alex-ordre-partiel",
        "title": "S’entraîner · Ordre partiel",
        "prompt": "La divisibilité est-elle un ordre partiel sur les entiers strictement positifs ?",
        "solution": "Oui. Tout entier se divise lui-même. Si a divise b et b divise a, les deux quotients positifs ont pour produit 1, donc a = b. Si a divise b et b divise c, la multiplication des quotients montre que a divise c.",
        "kind": "fixed",
        "version": "v1",
        "variants": []
      },
      {
        "id": "alex-ex-ordre-total",
        "skillId": "alex-ordre-total",
        "title": "S’entraîner · Ordre total",
        "prompt": "La divisibilité sur {1,2,4,8} est-elle totale ?",
        "solution": "Oui. Ce sont les puissances de 2 de 2⁰ à 2³, et celle de plus petit exposant divise celle de plus grand exposant.",
        "kind": "fixed",
        "version": "v1",
        "variants": []
      },
      {
        "id": "alex-ex-element-minimal",
        "skillId": "alex-element-minimal",
        "title": "S’entraîner · Élément minimal",
        "prompt": "Trouve les éléments minimaux de {4,6,8,12} pour la divisibilité.",
        "solution": "4 et 6. Le nombre 8 est divisible par 4 et 12 est divisible par 4 et 6.",
        "kind": "fixed",
        "version": "v1",
        "variants": []
      },
      {
        "id": "alex-ex-plus-petit",
        "skillId": "alex-plus-petit",
        "title": "S’entraîner · Plus petit élément",
        "prompt": "L’ordre usuel sur ℤ possède-t-il un plus petit élément ?",
        "solution": "Non. Pour tout n ∈ ℤ, n − 1 ∈ ℤ et n − 1 < n.",
        "kind": "fixed",
        "version": "v1",
        "variants": []
      },
      {
        "id": "alex-ex-unicite-plus-petit",
        "skillId": "alex-unicite-plus-petit",
        "title": "S’entraîner · Unicité du plus petit élément",
        "prompt": "Si on omet l’antisymétrie, peux-tu construire une relation réflexive et transitive avec deux plus petits éléments ?",
        "solution": "Oui. Sur {a,b} avec a ≠ b, définis la relation par x ≤ y pour tous x,y. Les deux éléments sont alors plus petits au sens de la définition.",
        "kind": "fixed",
        "version": "v1",
        "variants": []
      }
    ]
  },
  {
    "course": {
      "type": "alexandria.parcours",
      "schema": 1,
      "id": "alex-ensembles",
      "title": "Premiers pas avec les ensembles",
      "discipline": "Mathématiques",
      "description": "Apprendre à distinguer appartenance et inclusion, puis à former une intersection.",
      "skills": [
        {
          "id": "alex-appartenance",
          "title": "Appartenance",
          "description": "La notation x ∈ A signifie que x est un élément de l’ensemble A.",
          "prerequisites": [],
          "lesson": {
            "kind": "definition",
            "examples": "2 ∈ {1,2,3}.",
            "counterexamples": "{2} ∉ {1,2,3}. Cet ensemble contient le nombre 2, pas le singleton {2}.",
            "proof": ""
          }
        },
        {
          "id": "alex-inclusion",
          "title": "Inclusion",
          "description": "A ⊆ B signifie que tout élément de A appartient à B.",
          "prerequisites": [
            "alex-appartenance"
          ],
          "lesson": {
            "kind": "definition",
            "examples": "{2,3} ⊆ {1,2,3}.",
            "counterexamples": "{2,4} n’est pas inclus dans {1,2,3} car 4 appartient au premier ensemble mais pas au second.",
            "proof": ""
          }
        },
        {
          "id": "alex-intersection",
          "title": "Intersection",
          "description": "L’intersection A ∩ B est l’ensemble des éléments qui appartiennent à la fois à A et à B.",
          "prerequisites": [
            "alex-appartenance"
          ],
          "lesson": {
            "kind": "definition",
            "examples": "{1,2,3} ∩ {2,4} = {2}.",
            "counterexamples": "1 n’appartient pas à {1,2} ∩ {2,3}. Appartenir à un seul des deux ensembles ne suffit pas.",
            "proof": ""
          }
        }
      ]
    },
    "exercises": [
      {
        "id": "alex-ex-appartenance",
        "skillId": "alex-appartenance",
        "title": "S’entraîner · Appartenance",
        "prompt": "Parmi 1 et {1}, lesquels appartiennent à {0,{1}} ?",
        "solution": "Seul {1} appartient à cet ensemble. Ses éléments sont 0 et {1}.",
        "kind": "fixed",
        "version": "v1",
        "variants": []
      },
      {
        "id": "alex-ex-inclusion",
        "skillId": "alex-inclusion",
        "title": "S’entraîner · Inclusion",
        "prompt": "L’ensemble vide est-il inclus dans {2} ?",
        "solution": "Oui. Il n’existe aucun élément de l’ensemble vide qui n’appartienne pas à {2}.",
        "kind": "fixed",
        "version": "v1",
        "variants": []
      },
      {
        "id": "alex-ex-intersection",
        "skillId": "alex-intersection",
        "title": "S’entraîner · Intersection",
        "prompt": "Calcule {1,3,5} ∩ {2,3,4,5}.",
        "solution": "{3,5}, car ce sont les deux seuls éléments communs.",
        "kind": "fixed",
        "version": "v1",
        "variants": []
      }
    ]
  }
];
