// =======================================
// データ
// =======================================

let npcData = [];

// =======================================
// 初期化
// =======================================

window.onload = async () =>
{
    await loadNpcData();

    createNpcSelect();

    createNpcPeriodSelect();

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
        return;
    }

    if(
        npcName ===
        "ユーザーメイク"
    )
    {
        return;
    }

    const npcVersions =
        npcData.filter(
            npc =>
                npc.名前 ===
                npcName
        );

    npcVersions.forEach(
        npc =>
        {
            select.add(

                new Option(
                    npc.period,
                    npc.id
                )

            );
        }
    );
}
