'use strict';

function prepareState(saved) {
  const library = {...saved.library};
  const mastery = {...saved.mastery};
  const progress = {...saved.progress};
  for (const course of saved.courses) {
    for (const skill of course.skills) {
      library[skill.id] ??= skillRecord(skill);
      const previous = progress[course.id]?.entries[skill.id];
      if (previous && (!mastery[skill.id] || Date.parse(previous.updatedAt) > Date.parse(mastery[skill.id].updatedAt))) {
        mastery[skill.id] = previous;
      }
    }
  }
  return {...saved, courses:withLibrary(saved.courses, library), library, mastery, progress,
    exercises:saved.exercises ?? {}, attempts:saved.attempts ?? {}};
}

function withLibrary(courses, library) {
  return courses.map(course => ({...course, skills:course.skills.map(skill => ({
    ...skill, ...library[skill.id], prerequisites:skill.prerequisites
  }))}));
}

function recordKey(record) { return record.kind + '/' + record.record_id; }

function recordsOf(state) {
  const records = [];
  for (const [kind, values] of Object.entries({
    skill:state.library, mastery:state.mastery, legacy:state.progress,
    exercise:state.exercises, attempt:state.attempts
  })) {
    for (const [id, payload] of Object.entries(values)) records.push({kind, record_id:id, payload});
  }
  for (const course of state.courses) {
    const skills = course.skills.map(({id, prerequisites}) => ({id, prerequisites}));
    records.push({kind:'course', record_id:course.id, payload:{...course, skills}});
  }
  return new Map(records.map(record => [recordKey(record), record]));
}

function stateFromRecords(records, active) {
  const groups = {skill:{}, mastery:{}, legacy:{}, exercise:{}, attempt:{}};
  const courses = [];
  for (const {kind, record_id, payload} of records.values()) {
    if (kind === 'course') courses.push(payload);
    else groups[kind][record_id] = payload;
  }
  const joined = withLibrary(courses, groups.skill);
  joined.forEach(validateCourse);
  return prepareState({courses:joined, active:joined.some(course => course.id === active) ? active : joined[0]?.id ?? null,
    library:groups.skill, mastery:groups.mastery, progress:groups.legacy,
    exercises:groups.exercise, attempts:groups.attempt});
}

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
}

function changedRecords(before, after) {
  const old = recordsOf(before);
  return [...recordsOf(after).values()].filter(record =>
    JSON.stringify(canonical(old.get(recordKey(record))?.payload)) !== JSON.stringify(canonical(record.payload)));
}

function renderTemplate(text, parameters) {
  return text.replace(/\{\{\s*([a-zA-Z][a-zA-Z0-9_]*)\s*\}\}/g, (_, key) => {
    if (!Object.hasOwn(parameters, key)) throw new Error('Paramètre manquant : ' + key + '.');
    return String(parameters[key]);
  });
}

function exerciseVariants(kind, text, solution, source) {
  if (kind === 'fixed') return [];
  let variants;
  try { variants = JSON.parse(source); }
  catch { throw new Error('Saisis un tableau JSON de variantes valides.'); }
  if (!Array.isArray(variants) || !variants.length || variants.length > 200) {
    throw new Error('Ajoute entre 1 et 200 variantes.');
  }
  for (const parameters of variants) {
    if (!object(parameters) || !Object.values(parameters).every(value => ['string','number'].includes(typeof value))) {
      throw new Error('Chaque variante doit associer des noms de paramètres à des textes ou des nombres.');
    }
    renderTemplate(text, parameters);
    renderTemplate(solution, parameters);
  }
  return variants;
}

function makeAttempt(exercise) {
  const parameters = exercise.kind === 'fixed' ? {} :
    exercise.variants[Math.floor(Math.random() * exercise.variants.length)];
  return {id:newId(), exerciseId:exercise.id, skillId:exercise.skillId, version:exercise.version,
    parameters, title:exercise.title,
    prompt:exercise.kind === 'fixed' ? exercise.prompt : renderTemplate(exercise.prompt, parameters),
    solution:exercise.kind === 'fixed' ? exercise.solution : renderTemplate(exercise.solution, parameters),
    answer:'', result:null,
    startedAt:new Date().toISOString()};
}

function mergeImportedExercises(course, included = []) {
  if (!Array.isArray(included)) fail('Liste d’exercices invalide.');
  const result = {...state.exercises};
  const ids = new Set(course.skills.map(skill => skill.id));
  for (const exercise of included) {
    if (!object(exercise) || !identifier(exercise.id) || !ids.has(exercise.skillId) ||
        !requiredText(exercise.title, 160) || !requiredText(exercise.prompt, 5000) ||
        !requiredText(exercise.solution, 5000) || !identifier(exercise.version) ||
        !['fixed','parameterized'].includes(exercise.kind) || !Array.isArray(exercise.variants)) {
      fail('Exercice invalide dans le fichier de parcours.');
    }
    const variants = exerciseVariants(exercise.kind, exercise.prompt, exercise.solution, JSON.stringify(exercise.variants));
    result[exercise.id] ??= {...exercise, variants};
  }
  return result;
}

function mergeImportedAttempts(included = []) {
  if (!Array.isArray(included)) fail('Liste de tentatives invalide.');
  const result = {...state.attempts};
  for (const attempt of included) {
    if (!object(attempt) || ![attempt.id, attempt.exerciseId, attempt.skillId, attempt.version].every(identifier) ||
        !requiredText(attempt.title, 160) || !requiredText(attempt.prompt, 100000) ||
        !requiredText(attempt.solution, 100000) || typeof attempt.answer !== 'string' || attempt.answer.length > 10000 ||
        !object(attempt.parameters) || !Number.isFinite(Date.parse(attempt.startedAt)) ||
        ![null,'reussi','a-revoir'].includes(attempt.result) ||
        (attempt.result && !Number.isFinite(Date.parse(attempt.completedAt)))) {
      fail('Tentative invalide dans le fichier de progression.');
    }
    if (!result[attempt.id] || (!result[attempt.id].result && attempt.result)) result[attempt.id] = attempt;
  }
  return result;
}

function studyQueue(course, workspace) {
  const groups = {resume:[], review:[], ready:[], count:0, blocked:0};
  const skills = new Map(course.skills.map(skill => [skill.id, skill]));
  const attempts = new Map();
  for (const attempt of Object.values(workspace.attempts)) {
    const history = attempts.get(attempt.exerciseId) ?? {ongoing:null, latest:null};
    if (!attempt.result && (!history.ongoing || Date.parse(attempt.startedAt) > Date.parse(history.ongoing.startedAt))) history.ongoing = attempt;
    if (attempt.result && (!history.latest || Date.parse(attempt.completedAt) > Date.parse(history.latest.completedAt))) history.latest = attempt;
    attempts.set(attempt.exerciseId, history);
  }

  const exercises = new Map();
  for (const exercise of Object.values(workspace.exercises)) {
    if (!skills.has(exercise.skillId)) continue;
    if (!exercises.has(exercise.skillId)) exercises.set(exercise.skillId, []);
    exercises.get(exercise.skillId).push(exercise);
  }

  const isMastered = id => workspace.mastery[id]?.status === 'maitrise';
  for (const skill of course.skills) {
    const accessible = skill.prerequisites.every(isMastered);
    for (const exercise of exercises.get(skill.id) ?? []) {
      groups.count += 1;
      const {ongoing, latest} = attempts.get(exercise.id) ?? {};
      const item = {exercise, skill, ongoing};
      if (ongoing) groups.resume.push(item);
      else if (latest?.result === 'a-revoir') groups.review.push(item);
      else if (!latest && !isMastered(skill.id)) {
        if (accessible) groups.ready.push(item);
        else groups.blocked += 1;
      }
    }
  }
  return groups;
}

function skillRecord({id, title, description, lesson}, previous) {
  const content = lesson ?? previous?.lesson;
  return content ? {id, title, description, lesson:content} : {id, title, description};
}

function validLesson(lesson) {
  return lesson === undefined || (object(lesson) &&
    ['notion', 'definition', 'theoreme'].includes(lesson.kind) &&
    [lesson.examples, lesson.counterexamples, lesson.proof].every(optionalText) &&
    (lesson.diagram === undefined || lesson.diagram === 'losange'));
}
