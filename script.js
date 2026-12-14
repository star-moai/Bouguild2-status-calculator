const npcData =
    await fetch("./data/NPC.json")
    .then(r => r.json());

const raceData =
    await fetch("./data/種族.json")
    .then(r => r.json());

const jobData =
    await fetch("./data/職業.json")
    .then(r => r.json());

const equipData =
    await fetch("./data/装備.json")
    .then(r => r.json());

const skillData =
    await fetch("./data/スキル.json")
    .then(r => r.json());

const golemData =
    await fetch("./data/ゴーレム改造.json")
    .then(r => r.json());

const rareData =
    await fetch("./data/超レア.json")
    .then(r => r.json());

const state = {

    npc: "",

    npcPeriod: "",

    race: "",

    material: "",

    previousJob: "",

    currentJob: "",

    personality1: "",

    personality2: ""

};
