// =======================================
// データ
// =======================================

let npcData = [];
let raceData = [];
let jobData = [];

// =======================================
// 初期化
// =======================================

window.onload = async () =>
{
    await loadNpcData();

    await loadRaceData();

    await loadJobData();

    createNpcSelect();

    createNpcPeriodSelect();

    createRaceSelect();

    createPreviousJobSelect();

    setupEventListeners();
};


// =======================================
// JSON読込
// =======================================

async function loadNpcData()
{
    try
    {
        const response = await fetch(
            "./data/NPC.json"
        );

        npcData = await response.json();

        console.log(
            "NPC読込完了",
            npcData.length
        );
    }
    catch(error)
    {
        console.error(
            "NPC.json読込失敗",
            error
        );
    }
}

async function loadRaceData()
{
    const response =
        await fetch(
            "./data/種族.json"
        );

    raceData =
        await response.json();
}

async function loadJobData()
{
    const response =
        await fetch(
            "./data/職業.json"
        );

    jobData =
        await response.json();
}
// =======================================
// NPCリスト生成
// =======================================

function createNpcSelect()
{
    const select =
        document.getElementById(
            "npcSelect"
        );

    select.innerHTML = "";

    // 空白
    select.add(
        new Option(
            "",
            ""
        )
    );

    // ユーザーメイク
    select.add(
        new Option(
            "ユーザーメイク",
            "ユーザーメイク"
        )
    );

    // NPC名一覧
    const npcNames =
        [
            ...new Set(
                npcData.map(
                    npc => npc.名前
                )
            )
        ];

    npcNames.forEach(
        npcName =>
        {
            select.add(
                new Option(
                    npcName,
                    npcName
                )
            );
        }
    );
}

function createNpcPeriodSelect()
{
    const select =
        document.getElementById(
            "npcPeriodSelect"
        );

    select.innerHTML = "";

    select.disabled = true;

    select.add(
        new Option(
            "",
            ""
        )
    );
}


function createRaceSelect()
{
    const select =
        document.getElementById(
            "raceSelect"
        );

    select.innerHTML = "";

    select.disabled = true;

    select.add(
        new Option(
            "",
            ""
        )
    );
}

function createPreviousJobSelect()
{
    const select =
        document.getElementById(
            "previousJobSelect"
        );

    select.innerHTML = "";

    select.disabled = true;

    select.add(
        new Option(
            "",
            ""
        )
    );
}


// =======================================
// イベント設定
// =======================================

function setupEventListeners()
{
    document
    .getElementById(
        "npcSelect"
    )
    .addEventListener(
        "change",
        npcChanged
    );
    document
    .getElementById(
        "npcPeriodSelect"
    )
    .addEventListener(
        "change",
    npcPeriodChanged
);
}


// =======================================
// NPC変更時
// =======================================

function npcChanged()
{
    const selectedNpc =
        document
        .getElementById(
            "npcSelect"
        )
        .value;

    console.log(
        "選択NPC:",
        selectedNpc
    );
    
    updateNpcPeriods(
        selectedNpc
    );
    updateRace(
        selectedNpc
    );
    updatePreviousJob(
        selectedNpc
    );
    if(selectedNpc === "")
    {
        console.log(
            "空白状態"
        );
        return;
    }

    if(
        selectedNpc ===
        "ユーザーメイク"
    )
    {
        console.log(
            "ユーザーメイク選択"
        );
        return;
    }

    const npcVersions =
        npcData.filter(
            npc =>
                npc.名前 ===
                selectedNpc
        );

    console.log(
        "該当データ",
        npcVersions
    );

    console.log(
        "時期数:",
        npcVersions.length
    );
}

function updateNpcPeriods(
    npcName
)
{
    const select =
        document
        .getElementById(
            "npcPeriodSelect"
        );

    select.innerHTML = "";

    select.add(
        new Option(
            "",
            ""
        )
    );

    if(
    npcName === ""
    )
    {
    select.disabled = true;

    return;
    }

    if(
    npcName ===
    "ユーザーメイク"
    )
    {
    select.disabled = true;

    return;
    }

    const npcVersions =
        npcData.filter(
            npc =>
                npc.名前 ===
                npcName
        );
        if(
        npcVersions.length <= 1
    )
    {
        select.disabled = true;

        select.innerHTML = "";

        select.add(
            new Option(
                "",
                ""
            )
        );

        updateRaceFromNpcPeriod();

        return;
    }
    select.disabled = false;
    npcVersions.forEach(
        npc =>
        {
            select.add(

                new Option(
                    npc.時期,
                    npc.id
                )

            );
        }
    );
}
function updateRace(
    npcName
)
{
    const select =
        document.getElementById(
            "raceSelect"
        );

    select.innerHTML = "";

    if(
        npcName === ""
    )
    {
        select.disabled =
            true;

        return;
    }

    if(
        npcName ===
        "ユーザーメイク"
    )
    {
        select.disabled =
            false;

        select.add(
            new Option(
                "",
                ""
            )
        );

        raceData.forEach(
            race =>
            {
                if(
                    race.備考 ===
                    "選択不可"
                )
                {
                    return;
                }

                select.add(

                    new Option(
                        race.種族名,
                        race.id
                    )

                );
            }
        );
        updatePreviousJob(
        npcName
        );

        return;
    }

       select.disabled = true;

    updateRaceFromNpcPeriod();
}
function npcPeriodChanged()
{
    updateRaceFromNpcPeriod();

    const selectedNpc =
        document
        .getElementById(
            "npcSelect"
        )
        .value;

    updatePreviousJob(
        selectedNpc
    );
}
function updateRaceFromNpcPeriod()
{
    const npcSelect =
        document.getElementById(
            "npcSelect"
        );

    const periodSelect =
        document.getElementById(
            "npcPeriodSelect"
        );

    const raceSelect =
        document.getElementById(
            "raceSelect"
        );

    const npcName =
        npcSelect.value;

    // ユーザーメイクは対象外

    if(
        npcName ===
        "ユーザーメイク"
    )
    {
        return;
    }

    raceSelect.innerHTML = "";

    const npcVersions =
        npcData.filter(
            npc =>
                npc.名前 ===
                npcName
        );

    // 時期が1種類だけ

    if(
        npcVersions.length === 1
    )
    {
        raceSelect.disabled = true;

        raceSelect.add(
            new Option(
                npcVersions[0].種族,
                npcVersions[0].種族
            )
        );

        return;
    }

    const selectedId =
        Number(
            periodSelect.value
        );

    if(
        !selectedId
    )
    {
        return;
    }

    const selectedNpc =
        npcData.find(
            npc =>
                npc.id ===
                selectedId
        );

    if(
        !selectedNpc
    )
    {
        return;
    }

    raceSelect.add(
        new Option(
            selectedNpc.種族,
            selectedNpc.種族
        )
    );
}
function updatePreviousJob(
    npcName
)
{
    const select =
        document.getElementById(
            "previousJobSelect"
        );

    select.innerHTML = "";

    // 空白

    if(
        npcName === ""
    )
    {
        select.disabled = true;

        return;
    }

    // ユーザーメイク

    if(
        npcName ===
        "ユーザーメイク"
    )
    {
        select.disabled = false;

        select.add(
            new Option(
                "",
                ""
            )
        );

        select.add(
            new Option(
                "未転職",
                "0"
            )
        );

        const baseJobs =
            jobData.filter(
                job =>
                    job.id >= 2001
                    &&
                    job.id <= 2014
            );

        baseJobs.forEach(
            job =>
            {
                select.add(
                    new Option(
                        job.職業名,
                        job.id
                    )
                );
            }
        );

        return;
    }

    // NPC

    const periodSelect =
        document.getElementById(
            "npcPeriodSelect"
        );

    const npcVersions =
        npcData.filter(
            npc =>
                npc.名前 ===
                npcName
        );
    console.log(
        "前職更新",
        npcName
    );

    console.log(
        "候補NPC",
        npcVersions
    );

    let currentNpc;

if(
    npcVersions.length === 1
)
{
    currentNpc =
        npcVersions[0];
}
else
{
    if(
        periodSelect.value === ""
    )
    {
        select.disabled = true;

        return;
    }

    currentNpc =
        npcData.find(
            npc =>
                npc.id ===
                Number(
                    periodSelect.value
                )
        );
}

    if(
        !currentNpc
    )
    {
        return;
    }
    console.log(
        "currentNpc",
        currentNpc
    );


    // 転職不可

    if(
        currentNpc.現職
        !==
        "転職可"
    )
    {
        select.disabled = true;

        select.add(
            new Option(
                currentNpc.前職,
                currentNpc.前職
            )
        );

        return;
    }

    // 転職可NPC

    select.disabled = false;

    select.add(
        new Option(
            "",
            ""
        )
    );

    select.add(
        new Option(
            "未転職",
            "0"
        )
    );

    select.add(
        new Option(
            currentNpc.前職,
            currentNpc.前職
        )
    );
}
