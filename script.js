// =======================================
// データ
// =======================================

console.log("テスト成功");

let npcData = [];


// =======================================
// 初期化
// =======================================

window.onload = async () =>
{
    console.log("初期化開始");

    await loadNpcData();

    createNpcSelect();

    setupEventListeners();

    console.log("初期化完了");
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
                    npc => npc.name
                )
            )
        ];

    npcNames.sort();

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
                npc.name ===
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
