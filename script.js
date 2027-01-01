
// =======================================
// データ
// =======================================

let npcData = [];
let raceData = [];
let jobData = [];
let itemData = [];
let superRareData = [];
// =======================================
// 装備の能力値項目
// =======================================

const BATTLE_STATS = [
    "攻撃力",
    "追加ダメージ",
    "命中精度",
    "必殺率",
    "攻撃回数",
    "防御力",
    "回避能力",
    "魔法攻撃力",
    "魔法回復量",
    "魔法防御力",
    "罠解除能力",
    "最大HP"
];
// =======================================
// 職業の略称
// =======================================

const SAVE_JOB_SHORT_NAMES = {
    "戦士": "戦",
    "剣士": "剣",
    "盗賊": "盗",
    "僧侶": "僧",
    "魔法使い": "魔",
    "狩人": "狩",
    "修道者": "修",
    "侍": "侍",
    "剣聖": "聖",
    "秘法剣士": "秘",
    "賢者": "賢",
    "忍者": "忍",
    "君主": "君",
    "ロイヤルライン": "ロ"
};

// =======================================
// 個性1の略称
// =======================================

const SAVE_PERSONALITY_SHORT_NAMES = {
    "エリート": "エ",
    "天使に祝福されし者": "天",
    "竜に育てられし者": "竜",
    "捨て子": "捨",
    "魔人の申し子": "魔人",
    "古武術習得": "古",
    "隠遁者の知識": "隠",
    "使い魔所有": "使",
    "騎士の家系": "騎",
    "傭兵経験": "傭",
    "武家の出": "武",
    "鷹の目": "鷹",
    "賢聖の家系": "賢",
    "魔法の知識": "魔法",
    "火炎の知識": "火",
    "冷気の知識": "冷",
    "稲妻の知識": "稲",
    "失われた知識": "失"
};
// =======================================
// アイテムステータス倍率の対象
// =======================================

const ITEM_STAT_MULTIPLIER_TARGETS =
    BATTLE_STATS.filter(
        statName =>
            statName !== "追加ダメージ" &&
            statName !== "攻撃回数"
    );

const BASE_STATS = [
    "力",
    "知恵",
    "精神",
    "体力",
    "敏捷",
    "運"
];
// =======================================
// 装備倍率の対象一覧
// =======================================

const EQUIPMENT_MULTIPLIER_TARGETS = [
    "細剣倍率",
    "剣倍率",
    "刀倍率",
    "弓倍率",
    "鎧倍率",
    "重鎧倍率",
    "盾倍率",
    "小手倍率",
    "ワンド倍率",
    "ロッド倍率",
    "魔道書倍率",
    "法衣倍率",
    "宝石倍率",
    "その他倍率"
];
// =======================================
// 通常称号一覧
// =======================================

const NORMAL_EQUIPMENT_TITLES = [
    "最低な",
    "臭い",
    "(無称号)",
    "名工の",
    "魔性の",
    "宿った",
    "伝説の",
    "恐ろしい",
    "壊れた"
];
// =======================================
// 通常称号の戦闘能力値倍率
// =======================================

const NORMAL_TITLE_MULTIPLIERS = {
    "最低な": 0.5,
    "臭い": 0.8,
    "(無称号)": 1,
    "名工の": 1.33,
    "魔性の": 1.58,
    "宿った": 2.1,
    "伝説の": 2.75,
    "恐ろしい": 3.5,
    "壊れた": 5
};
let golemModData = [];
let skillData = [];
let tooltipVisible = false;
let tooltipHideTimer = null;
// スキル逆引き取得元のツールチップ固定状態
let sourceTooltipPinned = false;
let skillTooltipHideTimer = null;

const state = {
    npc: "",
    npcPeriod: "",
    race: "",
    previousJob: "",
    currentJob: "",
    material: "",
    personality1: "",
    personality2: "",
    level: 1,
    maxLevel: 1,
// =======================================
// 行動率設定
// =======================================
    attackActionRate: 100,
    priestMagicRate: 75,
    mageMagicRate: 75,
    dragonBreathRate: 50,
    strength: 0,
    intelligence: 0,
    spirit: 0,
    vitality: 0,
    agility: 0,
    luck: 0,
    golemMods: [],
    collapsedGolemGroups: {},
    acquiredSkillIds: [],
    fixedEquipment: [],
    equipmentSlots: 0,
    activeSkillIds: [],
    inactiveSkillIds: [],
    equipment: Array.from(
        { length: 60 },
        () => createEmptyEquipment()
    ),
    equipmentCalculated: Array(60).fill(null),
    selectedEquipmentIndex: null,
// 魔造素材の追加設定
    materialEquipment: {
        materialId: null,
        superRareId: null,
        title: "(無称号)",
        gemId: null
    },

// 魔造素材の計算結果
    materialCalculated: null,
// 装備倍率の計算結果
    equipmentMultipliers: {},
// アイテムステータス倍率
    itemStatMultipliers: {},
// 固有装備の補正前・補正後能力値
    fixedEquipmentCalculated: {},
// 装備による基本能力値補正
    equipmentBaseStatBonuses: {},
// 補正適用後の基本能力値（下限1）
    calculatedBaseStats: {},
// 装備による戦闘能力値合計
    equipmentBattleStats: {},
// 追加ダメージの計算結果
additionalDamageCalculated: {
    base: 0,
    multiplier: 0,
    value: 0,
    shiftChange: false
},
// 攻撃回数の計算結果
    attackCountCalculated: null,
// 格闘状態
    isUnarmed: true,
// =======================================
// パーティ設定
// =======================================

partySettings: {
    partySize: 6,
    position: null,

    sage: "none",

    leon: false,
    lilina: false,
    georg: false,

    happyRabbitCount: 0,
    elfCount: 0,
    sameGenderCount: 0,
    oppositeGenderCount: 0,

    // 自動判定解除時に戻す手動設定
    manualLeon: false,
    manualLilina: false,
    manualGeorg: false
},
};

// =======================================
// キャラクター保存対象の定義
// =======================================

const CHARACTER_SAVE_FIELDS = [
    // キャラクター
    "npc",
    "npcPeriod",
    "race",

    // 職業
    "previousJob",
    "currentJob",

    // 素材
    "material",

    // 個性
    "personality1",
    "personality2",

    // レベル
    "level",
    "maxLevel",

    // 行動率
    "attackActionRate",
    "priestMagicRate",
    "mageMagicRate",
    "dragonBreathRate",

    // 基本能力値
    "strength",
    "intelligence",
    "spirit",
    "vitality",
    "agility",
    "luck",

    // ゴーレム改造
    "golemMods",

    // 装備
    "equipment",
    "materialEquipment",

    // パーティ設定
    "partySettings"
];

// =======================================
// 保存対象の項目だけを取り出す
// =======================================

function pickCharacterSaveFields(source)
{
    const result = {};

    for(const key of CHARACTER_SAVE_FIELDS)
    {
        if(
            Object.prototype.hasOwnProperty.call(
                source,
                key
            )
        )
        {
            result[key] =
                structuredClone(source[key]);
        }
    }

    return result;
}

const GOLEM_MATERIAL_IDS = [
    250001,
    250002,
    250020,
    250038
];

// 装備枠ごとの必要レベル

// [才能]なし
const SLOT_LEVEL_NORMAL = [
    1, 3, 6, 9, 12,
    16, 20, 25, 30, 36,
    42, 49, 58, 67, 77,
    89, 102, 118, 134, 150,
    166, 183, 200
];

// [才能]あり
const SLOT_LEVEL_TALENT = [
    1, 2, 5, 7, 10,
    13, 16, 20, 24, 29,
    34, 40, 46, 53, 60,
    67, 75, 83, 91, 99,
    108, 117, 126, 135, 145,
    158, 172, 187
];

// =======================================
// キャラクター保存システム
// =======================================

const SAVE_DATA_VERSION = 1;

const SAVE_SLOT_COUNT = 100;

const SAVE_STORAGE_KEYS = {
    draft: "characterDraft_v1",
    slots: "characterSaveSlots_v1"
};

// =======================================
// 保存途中の強制終了に備える復旧情報
// =======================================

const SAVE_RECOVERY_KEY =
    "characterSaveRecovery_v1";

// =======================================
// 保存復旧情報の管理
// =======================================

// 保存前の状態を記録
function beginSaveRecovery()
{
    // 既存の復旧情報を上書きしない
    if(
        localStorage.getItem(
            SAVE_RECOVERY_KEY
        ) !== null
    )
    {
        throw new Error(
            "未処理の保存復旧情報が残っています"
        );
    }

    const recovery = {
        version: 1,
        createdAt: new Date().toISOString(),
        oldSlots: localStorage.getItem(
            SAVE_STORAGE_KEYS.slots
        ),
        oldDraft: localStorage.getItem(
            SAVE_STORAGE_KEYS.draft
        )
    };

    localStorage.setItem(
        SAVE_RECOVERY_KEY,
        JSON.stringify(recovery)
    );
}

// 復旧情報を削除
function clearSaveRecovery()
{
    localStorage.removeItem(
        SAVE_RECOVERY_KEY
    );
}

// 復旧情報の有無を確認
function hasPendingSaveRecovery()
{
    return localStorage.getItem(
        SAVE_RECOVERY_KEY
    ) !== null;
}
// =======================================
// 保存復旧情報による書き込み制限
// =======================================

function canWriteWithoutPendingRecovery()
{
    try
    {
        if(hasPendingSaveRecovery())
        {
            console.error(
                "[保存データ]",
                "未処理の復旧情報があるため保存を禁止しました。"
            );

            return false;
        }

        return true;
    }
    catch(error)
    {
        console.error(
            "[保存データ] 復旧情報の確認失敗:",
            error
        );

        return false;
    }
}
// =======================================
// 保存復旧機能の安全性テスト
// 実際の保存データは変更しない
// =======================================

function testSaveRecoverySafety()
{
    const results = [];

    // ===================================
    // ① 通常状態の確認
    // ===================================

    const inspection =
        inspectPendingSaveRecovery();

    results.push({
        test: "recovery-inspection",
        success:
            inspection.status === "none" ||
            inspection.status === "unchanged" ||
            inspection.status === "changed" ||
            inspection.status === "invalid"
    });

    // ===================================
    // ② 保存禁止判定
    // ===================================

    const canWrite =
        canWriteWithoutPendingRecovery();

    results.push({
        test: "write-guard",
        success:
            typeof canWrite === "boolean"
    });

    // ===================================
    // ③ 復旧情報作成失敗
    // ===================================

    const preparePolicy =
        getSaveRecoveryErrorPolicy(
            "recovery-prepare-failed"
        );

    results.push({
        test: "recovery-prepare-failed",
        success:
            preparePolicy.blockWrite === true &&
            preparePolicy.stopAutoSave === true &&
            preparePolicy.stopCloudSync === true
    });

    // ===================================
    // ④ 復旧情報削除失敗
    // ===================================

    const cleanupPolicy =
        getSaveRecoveryErrorPolicy(
            "recovery-cleanup-failed"
        );

    results.push({
        test: "recovery-cleanup-failed",
        success:
            cleanupPolicy.blockWrite === true &&
            cleanupPolicy.stopAutoSave === true &&
            cleanupPolicy.preserveRecovery === true
    });

    // ===================================
    // ⑤ ロールバック失敗
    // ===================================

    const rollbackPolicy =
        getSaveRecoveryErrorPolicy(
            "rollback-failed"
        );

    results.push({
        test: "rollback-failed",
        success:
            rollbackPolicy.stopAutoSave === true &&
            rollbackPolicy.preserveRecovery === true
    });

    // ===================================
    // ⑥ ローカル競合
    // ===================================

    const conflictPolicy =
        getSaveRecoveryErrorPolicy(
            "local-conflict"
        );

    results.push({
        test: "local-conflict",
        success:
            conflictPolicy.blockWrite === true &&
            conflictPolicy.stopCloudSync === true
    });

    // ===================================
    // 結果表示
    // ===================================

    console.table(results);

    return results;
}
// =======================================
// 仮の保存領域による異常系テスト
// 本番の保存データは変更しない
// =======================================

function testSaveRecoveryTransactions()
{
    const results = [];

    // ===================================
    // 仮の保存処理
    // ===================================

    function runScenario(failurePoint)
    {
        const storage = new Map([
            ["slots", "OLD_SLOTS"],
            ["draft", "OLD_DRAFT"]
        ]);

        let recovery = null;
        let writesStarted = false;

        function setValue(key, value)
        {
            if(failurePoint === key)
            {
                throw new Error(
                    `書き込み失敗: ${key}`
                );
            }

            storage.set(key, value);
        }

        function rollback()
        {
            if(failurePoint === "rollback")
            {
                throw new Error(
                    "ロールバック失敗"
                );
            }

            storage.set(
                "slots",
                recovery.oldSlots
            );

            storage.set(
                "draft",
                recovery.oldDraft
            );
        }

        // ===================================
        // ① 復旧情報作成
        // ===================================

        try
        {
            if(failurePoint === "prepare")
            {
                throw new Error(
                    "復旧情報作成失敗"
                );
            }

            recovery = {
                oldSlots: storage.get("slots"),
                oldDraft: storage.get("draft")
            };
        }
        catch(error)
        {
            return {
                status: "prepare-failed",
                storage,
                recovery,
                writesStarted
            };
        }

        // ===================================
        // ② 本体書き込み
        // ===================================

        try
        {
            writesStarted = true;

            setValue(
                "slots",
                "NEW_SLOTS"
            );

            setValue(
                "draft",
                "NEW_DRAFT"
            );
        }
        catch(error)
        {
            try
            {
                rollback();
                recovery = null;

                return {
                    status: "write-failed",
                    storage,
                    recovery,
                    writesStarted
                };
            }
            catch(rollbackError)
            {
                return {
                    status: "rollback-failed",
                    storage,
                    recovery,
                    writesStarted
                };
            }
        }

        // ===================================
        // ③ 復旧情報削除
        // ===================================

        try
        {
            if(failurePoint === "cleanup")
            {
                throw new Error(
                    "復旧情報削除失敗"
                );
            }

            recovery = null;

            return {
                status: "saved",
                storage,
                recovery,
                writesStarted
            };
        }
        catch(error)
        {
            return {
                status: "cleanup-failed",
                storage,
                recovery,
                writesStarted
            };
        }
    }

    // ===================================
    // テストケース
    // ===================================

    const scenarios = [
        {
            name: "normal",
            failure: null,
            expectedStatus: "saved",
            expectedSlots: "NEW_SLOTS",
            expectedDraft: "NEW_DRAFT",
            recoveryExists: false
        },
        {
            name: "prepare-failed",
            failure: "prepare",
            expectedStatus: "prepare-failed",
            expectedSlots: "OLD_SLOTS",
            expectedDraft: "OLD_DRAFT",
            recoveryExists: false
        },
        {
            name: "slots-write-failed",
            failure: "slots",
            expectedStatus: "write-failed",
            expectedSlots: "OLD_SLOTS",
            expectedDraft: "OLD_DRAFT",
            recoveryExists: false
        },
        {
            name: "draft-write-failed",
            failure: "draft",
            expectedStatus: "write-failed",
            expectedSlots: "OLD_SLOTS",
            expectedDraft: "OLD_DRAFT",
            recoveryExists: false
        },
        {
            name: "rollback-failed",
            failure: "rollback",
            expectedStatus: "saved",
            expectedSlots: "NEW_SLOTS",
            expectedDraft: "NEW_DRAFT",
            recoveryExists: false
        },
        {
            name: "cleanup-failed",
            failure: "cleanup",
            expectedStatus: "cleanup-failed",
            expectedSlots: "NEW_SLOTS",
            expectedDraft: "NEW_DRAFT",
            recoveryExists: true
        }
    ];

    // ===================================
    // 結果確認
    // ===================================

    for(const scenario of scenarios)
    {
        const result =
            runScenario(
                scenario.failure
            );

        const success =
            result.status ===
                scenario.expectedStatus &&
            result.storage.get("slots") ===
                scenario.expectedSlots &&
            result.storage.get("draft") ===
                scenario.expectedDraft &&
            (result.recovery !== null) ===
                scenario.recoveryExists;

        results.push({
            test: scenario.name,
            success,
            actualStatus: result.status
        });
    }

    console.table(results);

    return results;
}
// =======================================
// 保存復旧情報の状態を確認
// データの書き換えは行わない
// =======================================

function inspectPendingSaveRecovery()
{
    try
    {
        const text = localStorage.getItem(
            SAVE_RECOVERY_KEY
        );

        if(text === null)
        {
            return { status: "none" };
        }

        const recovery = JSON.parse(text);

        if(
            !recovery ||
            recovery.version !== 1 ||
            !Object.hasOwn(recovery, "oldSlots") ||
            !Object.hasOwn(recovery, "oldDraft") ||
            !(
                recovery.oldSlots === null ||
                typeof recovery.oldSlots === "string"
            ) ||
            !(
                recovery.oldDraft === null ||
                typeof recovery.oldDraft === "string"
            )
        )
        {
            return { status: "invalid" };
        }

        const currentSlots =
            localStorage.getItem(
                SAVE_STORAGE_KEYS.slots
            );

        const currentDraft =
            localStorage.getItem(
                SAVE_STORAGE_KEYS.draft
            );

        const slotsChanged =
            currentSlots !== recovery.oldSlots;

        const draftChanged =
            currentDraft !== recovery.oldDraft;

        return {
            status:
                slotsChanged || draftChanged
                    ? "changed"
                    : "unchanged",
            slotsChanged,
            draftChanged,
            recovery
        };
    }
    catch(error)
    {
        console.error(
            "[保存復旧情報]",
            error
        );

        return { status: "invalid" };
    }
}
// =======================================
// 復元前のローカル保存データをバックアップ
// =======================================

function exportLocalSaveRecoveryBackup(
    snapshot = null
)
{
    try
    {
        // ===================================
        // 保存状態を取得
        // ===================================

        const source =
            snapshot ??
            getSaveRecoveryStorageSnapshot();

        if(!source.success)
        {
            throw new Error(
                "保存状態を取得できませんでした"
            );
        }

        const backup = {
            format: "character-local-recovery-backup",
            version: 1,
            exportedAt: new Date().toISOString(),

            currentSlots: source.slots,
            currentDraft: source.draft,
            recovery: source.recovery
        };

        const blob = new Blob(
            [JSON.stringify(backup, null, 2)],
            { type: "application/json" }
        );

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement("a");

        link.href = url;

        link.download =
            "character_recovery_backup_${getJstFileTimestamp()}.json";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(
            () => URL.revokeObjectURL(url),
            1000
        );

        return true;
    }
    catch(error)
    {
        console.error(
            "[復元前バックアップ]",
            error
        );

        alert(
            "復元前バックアップの作成に失敗しました。"
        );

        return false;
    }
}
// =======================================
// 復旧用：保存内容の書き込み
// =======================================
function writeSaveRecoveryValues(
    slots,
    draft,
    storage = localStorage
)
{
    if(slots === null)
    {
        storage.removeItem(
            SAVE_STORAGE_KEYS.slots
        );
    }
    else
    {
        storage.setItem(
            SAVE_STORAGE_KEYS.slots,
            slots
        );
    }

    if(draft === null)
    {
        storage.removeItem(
            SAVE_STORAGE_KEYS.draft
        );
    }
    else
    {
        storage.setItem(
            SAVE_STORAGE_KEYS.draft,
            draft
        );
    }

    if(
        storage.getItem(
            SAVE_STORAGE_KEYS.slots
        ) !== slots ||
        storage.getItem(
            SAVE_STORAGE_KEYS.draft
        ) !== draft
    )
    {
        throw new Error(
            "保存内容の書き込み結果が一致しません"
        );
    }
}
// =======================================
// 復旧用：復旧情報の削除と検証
// =======================================
function clearSaveRecoveryVerified(
    storage = localStorage
)
{
    storage.removeItem(
        SAVE_RECOVERY_KEY
    );

    if(
        storage.getItem(
            SAVE_RECOVERY_KEY
        ) !== null
    )
    {
        throw new Error(
            "復旧情報を削除できませんでした"
        );
    }
}
// =======================================
// 保存復旧情報からの手動復元
// =======================================
async function restorePendingSaveRecovery()
{
    const inspection =
        inspectPendingSaveRecovery();

    if(
        inspection.status === "none" ||
        inspection.status === "invalid"
    )
    {
        alert(
            "有効な復旧情報がありません。\n" +
            "必要に応じてJSONバックアップを確認してください。"
        );

        return { status: "unavailable" };
    }

    if(!isLocalSaveWebLocksAvailable())
    {
        alert(
            "このブラウザーでは安全な復元処理を利用できません。"
        );

        return { status: "unavailable" };
    }

    // 復元確認前の保存状態
    let expected;

    try
    {
        expected =
            getSaveRecoveryStorageSnapshot();

        if(!expected.success)
        {
            return { status: "unavailable" };
        }
    }
    catch(error)
    {
        console.error("[保存復旧]", error);

        return { status: "unavailable" };
    }

    const ok = confirm(
        "⚠ 保存データを復元します。\n\n" +
        "現在の保存内容は置き換えられます。\n" +
        "バックアップファイルが保存されていることを確認してください。"
    );

    if(!ok)
    {
        return { status: "cancelled" };
    }

    try
    {
        return await navigator.locks.request(
            LOCAL_SAVE_LOCK_NAME,
            { mode: "exclusive" },
            () =>
            {
                // ===================================
                // ロック取得後の競合確認
                // ===================================
                if(localSaveConflictState.detected)
                {
                    return { status: "conflict" };
                }

                const latest =
                    getSaveRecoveryStorageSnapshot();

                if(
                    !latest.success ||
                    latest.slots !== expected.slots ||
                    latest.draft !== expected.draft ||
                    latest.recovery !== expected.recovery
                )
                {
                    return { status: "conflict" };
                }

                const currentInspection =
                    inspectPendingSaveRecovery();

                if(
                    currentInspection.status === "none" ||
                    currentInspection.status === "invalid"
                )
                {
                    return { status: "conflict" };
                }

                const recovery =
                    currentInspection.recovery;

                // 復元前の状態
                const currentBackup = {
                    slots: latest.slots,
                    draft: latest.draft
                };

                // ===================================
                // ① 保存データの復元
                // ===================================
                characterAutoSaveReady = false;

                try
                {
                    writeSaveRecoveryValues(
                        recovery.oldSlots,
                        recovery.oldDraft
                    );
                }
                catch(error)
                {
                    console.error(
                        "[保存復旧] 復元失敗:",
                        error
                    );

                    // 元の保存状態へロールバック
                    try
                    {
                        writeSaveRecoveryValues(
                            currentBackup.slots,
                            currentBackup.draft
                        );
                    }
                    catch(rollbackError)
                    {
                        console.error(
                            "[保存復旧] ロールバック失敗:",
                            rollbackError
                        );

                        return {
                            status: "rollback-failed"
                        };
                    }

                    return { status: "failed" };
                }

                // ===================================
                // ② 復旧情報の削除
                // ===================================
                try
                {
                    clearSaveRecoveryVerified();
                }
                catch(error)
                {
                    console.error(
                        "[保存復旧] 復旧情報削除失敗:",
                        error
                    );

                    return {
                        status: "cleanup-failed"
                    };
                }

                // ===================================
                // ③ 復元成功
                // ===================================
                window.location.reload();

                return { status: "success" };
            }
        );
    }
    catch(error)
    {
        console.error(
            "[保存復旧] Web Locks処理失敗:",
            error
        );

        return { status: "failed" };
    }
}
// =======================================
// 復旧画面のバックアップ状態
// =======================================

let saveRecoveryBackupSnapshot = null;

// =======================================
// 復旧画面の状態監視
// =======================================

let saveRecoveryDialogTimer = null;

// =======================================
// 復旧画面の復元実行状態
// =======================================

let saveRecoveryRestoreBusy = false;

// =======================================
// 復旧画面の監視停止
// =======================================

function stopSaveRecoveryDialogMonitoring()
{
    if(saveRecoveryDialogTimer !== null)
    {
        clearInterval(
            saveRecoveryDialogTimer
        );

        saveRecoveryDialogTimer = null;
    }
}
// =======================================
// 復旧画面のバックアップ状態をリセット
// =======================================

function resetSaveRecoveryBackupState()
{
    saveRecoveryBackupSnapshot = null;

    const dialog =
        document.getElementById(
            "saveRecoveryDialog"
        );

    if(dialog)
    {
        dialog.dataset.backupRequested =
            "false";
    }
}
// =======================================
// 保存復旧による停止状態
// =======================================
const saveRecoveryStopState = {
    stopped: false,
    reason: null
};
// =======================================
// 保存復旧による停止状態の判定
// =======================================
function isSaveRecoveryStopped()
{
    // 明示的な停止状態
    if(saveRecoveryStopState.stopped)
    {
        return true;
    }

    // 復旧情報の存在確認
    try
    {
        if(hasPendingSaveRecovery())
        {
            return true;
        }
    }
    catch(error)
    {
        console.error(
            "[保存復旧] 停止状態の確認失敗:",
            error
        );

        return true;
    }

    return false;
}

// =======================================
// Web Locksを使った復旧状態の再確認
// =======================================
async function inspectSaveRecoveryAfterLock()
{
    if(!isLocalSaveWebLocksAvailable())
    {
        return {
            status: "unsupported"
        };
    }

    try
    {
        return await navigator.locks.request(
            LOCAL_SAVE_LOCK_NAME,
            {
                mode: "exclusive"
            },
            () =>
            {
                const inspection =
                    inspectPendingSaveRecovery();

                if(inspection.status === "none")
                {
                    return {
                        status: "clear"
                    };
                }

                return {
                    status: "pending",
                    inspection
                };
            }
        );
    }
    catch(error)
    {
        console.error(
            "[保存復旧] ロック後の状態確認失敗:",
            error
        );

        return {
            status: "error"
        };
    }
}
// =======================================
// 復旧状態を安全に再確認
// =======================================
async function recheckSaveRecoveryState()
{
    const result =
        await inspectSaveRecoveryAfterLock();

    if(result.status === "clear")
    {
        return {
            status: "clear"
        };
    }

    if(result.status === "pending")
    {
        stopAutomaticSavingForRecovery(
            "pending-recovery"
        );

        return {
            status: "pending"
        };
    }

    return {
        status: result.status
    };
}
// =======================================
// 保存復旧後の再開可能条件
// =======================================
function canResumeSavingAfterRecovery()
{
    // 復旧情報が残っている場合は不可
    try
    {
        if(hasPendingSaveRecovery())
        {
            return false;
        }

        // 保存領域へのアクセス確認
        localStorage.getItem(
            SAVE_STORAGE_KEYS.slots
        );

        localStorage.getItem(
            SAVE_STORAGE_KEYS.draft
        );
    }
    catch(error)
    {
        console.error(
            "[保存復旧] 再開条件の確認失敗:",
            error
        );

        return false;
    }

    // 別タブ競合がある場合は不可
    if(localSaveConflictState.detected)
    {
        return false;
    }

    return true;
}
// =======================================
// クラウド同期の再開可能条件
// =======================================
function canResumeCloudSyncAfterRecovery()
{
    // 保存復旧による停止状態
    if(isSaveRecoveryStopped())
    {
        return false;
    }

    // 保存処理の再開条件
    if(!canResumeSavingAfterRecovery())
    {
        return false;
    }

    return true;
}
// =======================================
// クラウド同期中の保存復旧状態確認
// =======================================
function canContinueCloudSyncAfterRecovery()
{
    if(canResumeCloudSyncAfterRecovery())
    {
        return true;
    }

    const message =
        "⚠ 保存復旧または保存競合が未解決のため、" +
        "クラウド同期を停止しました。";

    if(
        cloudAutoSyncState.enabled ||
        cloudAutoSyncState.starting ||
        cloudAutoSyncState.busy
    )
    {
        stopCloudAutoSync(
            message,
            true
        );
    }

    return false;
}
// =======================================
// 保存復旧によるクラウド同期停止表示
// =======================================
function updateCloudRecoveryStoppedStatus()
{
    if(!isSaveRecoveryStopped())
    {
        return false;
    }

    const priority =
        getSaveWarningPriority();

    const message =
        priority === "recovery"
            ? "⏸ 保存復旧のためクラウド同期停止中"
            : "⚠ 保存復旧または保存競合が未解決です。\n" +
              "クラウド同期を停止しています。";

    setCloudAutoSyncStatus(
        message,
        priority === "recovery"
            ? "idle"
            : "error"
    );

    return true;
}
// =======================================
// 保存復旧による停止表示の解除判定
// =======================================
function canClearRecoveryStoppedDisplay()
{
    if(isSaveRecoveryStopped())
    {
        return false;
    }

    if(!canResumeSavingAfterRecovery())
    {
        return false;
    }

    return true;
}
// =======================================
// 保存復旧とクラウド同期表示の整合性テスト
// 本番の保存データは変更しない
// =======================================
function testRecoveryCloudDisplayConsistency()
{
    const originalStopped =
        saveRecoveryStopState.stopped;

    const originalReason =
        saveRecoveryStopState.reason;

    const originalConflict =
        localSaveConflictState.detected;

    const statusElement =
        document.getElementById(
            "cloudAutoSyncStatus"
        );

    const originalMessage =
        statusElement?.textContent ?? "";

    const originalType =
        statusElement?.dataset.status ?? "idle";

    const results = [];

    try
    {
        const cases = [
            {
                name: "normal",
                stopped: false,
                conflict: false,
                expectedPriority: "normal"
            },
            {
                name: "recovery-stopped",
                stopped: true,
                conflict: false,
                expectedPriority: "recovery"
            },
            {
                name: "recovery-and-conflict",
                stopped: true,
                conflict: true,
                expectedPriority: "recovery"
            }
        ];

        for(const test of cases)
        {
            saveRecoveryStopState.stopped =
                test.stopped;

            saveRecoveryStopState.reason =
                test.stopped
                    ? "test"
                    : null;

            localSaveConflictState.detected =
                test.conflict;

            updateAllSaveWarnings();

            const priority =
                getSaveWarningPriority();

            const cloudMessage =
                statusElement?.textContent ?? "";

            const recoveryWarning =
                document.getElementById(
                    "saveRecoveryStopWarning"
                );

            const recoveryVisible =
                recoveryWarning !== null &&
                !recoveryWarning.hidden;

            const cloudStopped =
                cloudMessage.includes(
                    "保存復旧のためクラウド同期停止中"
                );

            const success =
                priority === test.expectedPriority &&
                (
                    test.stopped
                        ? recoveryVisible && cloudStopped
                        : !recoveryVisible
                );

            results.push({
                test: test.name,
                success,
                priority,
                recoveryVisible,
                cloudStopped
            });
        }
    }
    finally
    {
        saveRecoveryStopState.stopped =
            originalStopped;

        saveRecoveryStopState.reason =
            originalReason;

        localSaveConflictState.detected =
            originalConflict;

        updateAllSaveWarnings();

        if(statusElement)
        {
            setCloudAutoSyncStatus(
                originalMessage,
                originalType
            );
        }
    }

    console.table(results);

    return results;
}
// =======================================
// 保存復旧後の再開条件テスト
// 本番の保存データは変更しない
// =======================================
function testSaveRecoveryResumeConditions()
{
    const results = [];

    // ===================================
    // 通常状態
    // ===================================
    const normal =
        canResumeSavingAfterRecovery();

    const pending =
        hasPendingSaveRecovery();

    const conflict =
        localSaveConflictState.detected;

    results.push({
        test: "normal",
        success:
            normal ===
            (!pending && !conflict)
    });

    // ===================================
    // 別タブ競合
    // ===================================
    const originalConflict =
        localSaveConflictState.detected;

    try
    {
        localSaveConflictState.detected = true;

        results.push({
            test: "local-conflict",
            success:
                canResumeSavingAfterRecovery() ===
                false
        });
    }
    finally
    {
        localSaveConflictState.detected =
            originalConflict;
    }

    console.table(results);

    return results;
}
// =======================================
// 手動保存操作の許可判定
// =======================================
function canPerformManualSaveOperation()
{
    if(!isSaveRecoveryStopped())
    {
        return true;
    }

    alert(
        "⚠ 保存復旧処理が完了していないため、" +
        "保存データの変更を中止しました。\n\n" +
        "復旧情報とバックアップを確認してください。"
    );

    return false;
}
// =======================================
// 保存復旧の停止判定テスト
// 本番の保存データは変更しない
// =======================================
function testSaveRecoveryStopConditions()
{
    const originalStopped =
        saveRecoveryStopState.stopped;

    const results = [];

    try
    {
        // ===================================
        // 停止状態あり
        // ===================================
        saveRecoveryStopState.stopped = true;

        results.push({
            test: "stopped",
            success:
                isSaveRecoveryStopped() === true
        });

        // ===================================
        // 停止状態なし
        // ===================================
        saveRecoveryStopState.stopped = false;

        const pending =
            hasPendingSaveRecovery();

        results.push({
            test: "normal",
            success:
                isSaveRecoveryStopped() === pending
        });
    }
    finally
    {
        saveRecoveryStopState.stopped =
            originalStopped;
    }

    console.table(results);

    return results;
}

// =======================================
// 保存復旧の停止理由メッセージ
// =======================================
function getSaveRecoveryStopMessage(reason)
{
// ===================================
// 復旧情報が存在しない場合
// ===================================

let pendingRecovery = false;

try
{
    pendingRecovery =
        hasPendingSaveRecovery();
}
catch(error)
{
    console.error(
        "[保存復旧] 復旧情報の確認失敗:",
        error
    );

    return (
        "⚠ 保存状態を確認できません。\n" +
        "保存・同期を停止しています。\n" +
        "ブラウザーの保存領域を確認してください。"
    );
}

if(!pendingRecovery)
{
    return (
        "⚠ 保存・同期が停止しています。\n" +
        "未処理の復旧情報はありません。\n" +
        "保存データとバックアップを確認し、" +
        "問題がなければページを再読み込みしてください。"
    );
}
    switch(reason)
    {
        case "pending-recovery":
            return (
                "⚠ 未処理の保存復旧情報があります。\n" +
                "安全のため保存・同期を停止しています。\n" +
                "復旧情報とバックアップを確認してください。"
            );

        case "recovery-not-resolved":
            return (
                "⚠ 保存復旧状態を解消できていません。\n" +
                "保存・同期は停止しています。\n" +
                "復旧情報と保存状態を確認してください。"
            );

        case "failed":
            return (
                "⚠ 保存データの復元に失敗しました。\n" +
                "安全のため保存・同期を停止しています。\n" +
                "バックアップを確認してください。"
            );

        case "rollback-failed":
            return (
                "⚠ 保存データのロールバックに失敗しました。\n" +
                "保存内容が不完全な可能性があります。\n" +
                "操作を続けず、バックアップを確認してください。"
            );

        case "cleanup-failed":
            return (
                "⚠ 復旧情報の削除に失敗しました。\n" +
                "保存・同期を停止しています。\n" +
                "復旧情報を確認してください。"
            );

        default:
            return (
                "⚠ 保存・同期を停止しています。\n" +
                "保存復旧状態を確認してください。"
            );
    }
}
// =======================================
// 保存状態の警告表示優先順位
// =======================================
function getSaveWarningPriority()
{
    if(isSaveRecoveryStopped())
    {
        return "recovery";
    }

    if(localSaveConflictState.detected)
    {
        return "local-conflict";
    }

    return "normal";
}
// =======================================
// 保存関連の警告表示をまとめて更新
// =======================================
function updateAllSaveWarnings()
{
    updateSaveRecoveryStopWarning();
    updateLocalSaveConflictWarning();

    if(isSaveRecoveryStopped())
    {
        updateCloudRecoveryStoppedStatus();
        return;
    }

    // ===================================
    // 停止状態が解消された場合
    // ===================================

    if(canClearRecoveryStoppedDisplay())
    {
        const statusElement =
            document.getElementById(
                "cloudAutoSyncStatus"
            );

        if(
            statusElement &&
            statusElement.textContent.includes(
                "保存復旧のためクラウド同期停止中"
            )
        )
        {
            setCloudAutoSyncStatus(
                "クラウド自動同期：停止",
                "idle"
            );
        }
    }
}
// =======================================
// 保存復旧停止状態の再確認
// =======================================
function refreshSaveRecoveryStopState()
{
    // ===================================
    // 復旧情報が残っている場合
    // ===================================
    if(!canResumeSavingAfterRecovery())
    {
        saveRecoveryStopState.stopped = true;

        if(!saveRecoveryStopState.reason)
        {
            saveRecoveryStopState.reason =
                "recovery-not-resolved";
        }

        characterAutoSaveReady = false;

        updateAllSaveWarnings();

        return false;
    }

    // ===================================
    // 再開可能な状態
    // ===================================

    // ここでは停止状態を自動解除しない
    // 保存・同期の再開はページ再読み込み後に行う

    updateAllSaveWarnings();

    return true;
}
// =======================================
// 保存警告の表示優先順位テスト
// 本番の保存データは変更しない
// =======================================
function testSaveWarningPriority()
{
    const originalStopped =
        saveRecoveryStopState.stopped;

    const originalReason =
        saveRecoveryStopState.reason;

    const originalConflict =
        localSaveConflictState.detected;

    const results = [];

    try
    {
        const cases = [
            {
                name: "normal",
                stopped: false,
                conflict: false,
                expected: "normal"
            },
            {
                name: "local-conflict",
                stopped: false,
                conflict: true,
                expected: "local-conflict"
            },
            {
                name: "recovery",
                stopped: true,
                conflict: false,
                expected: "recovery"
            },
            {
                name: "recovery-and-conflict",
                stopped: true,
                conflict: true,
                expected: "recovery"
            }
        ];

        for(const test of cases)
        {
            saveRecoveryStopState.stopped =
                test.stopped;

            saveRecoveryStopState.reason =
                test.stopped
                    ? "test"
                    : null;

            localSaveConflictState.detected =
                test.conflict;

            updateAllSaveWarnings();

            const actual =
                getSaveWarningPriority();

            const recoveryWarning =
                document.getElementById(
                    "saveRecoveryStopWarning"
                );

            const conflictWarning =
                document.getElementById(
                    "localSaveConflictWarning"
                );

            const recoveryVisible =
                recoveryWarning !== null &&
                !recoveryWarning.hidden;

            const conflictVisible =
                conflictWarning !== null &&
                !conflictWarning.hidden;

            let displayCorrect = false;

            if(test.expected === "normal")
            {
                displayCorrect =
                    !recoveryVisible &&
                    !conflictVisible;
            }
            else if(
                test.expected === "local-conflict"
            )
            {
                displayCorrect =
                    !recoveryVisible &&
                    conflictVisible;
            }
            else
            {
                displayCorrect =
                    recoveryVisible &&
                    !conflictVisible;
            }

            results.push({
                test: test.name,
                success:
                    actual === test.expected &&
                    displayCorrect,
                actual,
                recoveryVisible,
                conflictVisible
            });
        }
    }
    finally
    {
        // 元の状態へ戻す
        saveRecoveryStopState.stopped =
            originalStopped;

        saveRecoveryStopState.reason =
            originalReason;

        localSaveConflictState.detected =
            originalConflict;

        updateAllSaveWarnings();
    }

    console.table(results);

    return results;
}
// =======================================
// 保存復旧の停止警告を表示
// =======================================
function updateSaveRecoveryStopWarning()
{
    let warning =
        document.getElementById(
            "saveRecoveryStopWarning"
        );

    if(!saveRecoveryStopState.stopped)
    {
        if(warning)
        {
            warning.hidden = true;
        }

        return;
    }

    if(!warning)
    {
        warning =
            document.createElement("div");

        warning.id =
            "saveRecoveryStopWarning";

        warning.style.position = "fixed";
        warning.style.left = "10px";
        warning.style.right = "10px";
        warning.style.bottom = "10px";
        warning.style.zIndex = "9999";
        warning.style.padding = "12px";
        warning.style.background = "#fff3cd";
        warning.style.color = "#664d03";
        warning.style.border = "2px solid #ffcc00";
        warning.style.borderRadius = "8px";
        warning.style.whiteSpace = "pre-line";

        document.body.appendChild(warning);
    }

    warning.hidden = false;

warning.textContent =
    getSaveRecoveryStopMessage(
        saveRecoveryStopState.reason
    );
    
    // 復旧情報がある場合のみボタンを表示
    try
    {
        if(hasPendingSaveRecovery())
        {
            const button =
                document.createElement("button");

            button.type = "button";
            button.textContent =
                "復旧画面を開く";

            button.style.display = "block";
            button.style.marginTop = "10px";
            button.style.padding = "8px 12px";

            button.addEventListener(
                "click",
                () =>
                {
                    showSaveRecoveryDialog();
                }
            );

            warning.appendChild(button);
        }
    }
    catch(error)
    {
        console.error(
            "[保存復旧] 復旧情報の確認失敗:",
            error
        );
    }
}
// =======================================
// 保存復旧情報の変更監視
// =======================================
let saveRecoveryStorageMonitorReady = false;

function initializeSaveRecoveryStorageMonitor()
{
    if(saveRecoveryStorageMonitorReady)
    {
        return;
    }

    saveRecoveryStorageMonitorReady = true;

    window.addEventListener(
        "storage",
        async event =>
        {
            if(event.key !== SAVE_RECOVERY_KEY)
            {
                return;
            }

            // ===================================
            // 保存処理完了後の復旧状態を確認
            // ===================================

            const result =
                await recheckSaveRecoveryState();

            if(result.status === "pending")
            {
                console.warn(
                    "[保存復旧]",
                    "未処理の復旧情報を検出しました。"
                );
            }

            if(
                result.status === "unsupported" ||
                result.status === "error"
            )
            {
                console.warn(
                    "[保存復旧]",
                    "復旧状態を安全に確認できませんでした。",
                    result.status
                );
            }
            // 保存停止状態と警告表示を再確認
            refreshSaveRecoveryStopState();
            // 復旧画面が開いている場合は更新
            refreshSaveRecoveryDialog();
        }
    );
}
// =======================================
// 保存復旧による自動処理の停止
// =======================================
function stopAutomaticSavingForRecovery(
    reason = "pending-recovery"
)
{
    saveRecoveryStopState.stopped = true;
    saveRecoveryStopState.reason = reason;

    characterAutoSaveReady = false;

updateAllSaveWarnings();

    const message =
        "⚠ 保存復旧情報が残っています。\n" +
        "安全のため保存・同期を停止しました。\n" +
        "復旧情報とバックアップを確認してください。";

    if(
        cloudAutoSyncState.enabled ||
        cloudAutoSyncState.starting ||
        cloudAutoSyncState.busy
    )
    {
        stopCloudAutoSync(message, true);
    }

    if(
        cloudAutoUploadState.enabled ||
        cloudAutoUploadState.starting ||
        cloudAutoUploadState.busy
    )
    {
        stopCloudAutoUpload(message);
    }

    if(
        cloudAutoDownloadState.enabled ||
        cloudAutoDownloadState.starting ||
        cloudAutoDownloadState.busy
    )
    {
        stopCloudAutoDownload(message);
    }
}
// =======================================
// 復元失敗時の保存・同期停止
// =======================================
function stopSavingAfterRecoveryFailure(status)
{
    const stopStatuses = [
        "failed",
        "rollback-failed",
        "cleanup-failed"
    ];

    if(!stopStatuses.includes(status))
    {
        return;
    }

    stopAutomaticSavingForRecovery(status);

    console.error(
        "[保存復旧] 復元失敗による停止:",
        status
    );
}
// =======================================
// 復元失敗時の停止条件テスト
// 本番の保存・同期状態は変更しない
// =======================================
function testRecoveryFailureStopConditions()
{
    const stopStatuses = [
        "failed",
        "rollback-failed",
        "cleanup-failed"
    ];

    const cases = [
        ["success", false],
        ["cancelled", false],
        ["conflict", false],
        ["unavailable", false],
        ["failed", true],
        ["rollback-failed", true],
        ["cleanup-failed", true]
    ];

    const results = cases.map(
        ([status, expected]) =>
        {
            const actual =
                stopStatuses.includes(status);

            return {
                status,
                success: actual === expected
            };
        }
    );

    console.table(results);

    return results;
}

// =======================================
// 復旧画面用の保存状態取得
// =======================================

function getSaveRecoveryStorageSnapshot()
{
    try
    {
        return {
            success: true,

            slots: localStorage.getItem(
                SAVE_STORAGE_KEYS.slots
            ),

            draft: localStorage.getItem(
                SAVE_STORAGE_KEYS.draft
            ),

            recovery: localStorage.getItem(
                SAVE_RECOVERY_KEY
            )
        };
    }
    catch(error)
    {
        console.error(
            "[保存復旧] 保存状態の取得失敗:",
            error
        );

        return {
            success: false,
            slots: null,
            draft: null,
            recovery: null
        };
    }
}
// =======================================
// 復旧画面の復元可否判定
// =======================================

function canRestoreFromRecoveryDialog(
    inspection,
    backupRequested,
    backupSnapshot,
    currentSnapshot
)
{
    if(
        inspection.status === "none" ||
        inspection.status === "invalid"
    )
    {
        return false;
    }

    if(!backupRequested)
    {
        return false;
    }

    if(
        !backupSnapshot ||
        !currentSnapshot ||
        !currentSnapshot.success
    )
    {
        return false;
    }

    return (
        backupSnapshot.slots === currentSnapshot.slots &&
        backupSnapshot.draft === currentSnapshot.draft &&
        backupSnapshot.recovery === currentSnapshot.recovery
    );
}
// =======================================
// 復旧画面の状態更新
// =======================================

function refreshSaveRecoveryDialog()
{
// ===================================
// 復元処理中は画面を更新しない
// ===================================

if(saveRecoveryRestoreBusy)
{
    return;
}
    const dialog =
        document.getElementById(
            "saveRecoveryDialog"
        );

    if(!dialog || !dialog.open)
    {
        return;
    }

    const inspection =
        inspectPendingSaveRecovery();

    const current =
        getSaveRecoveryStorageSnapshot();

    const status =
        document.getElementById(
            "saveRecoveryStatus"
        );

    const backupStatus =
        document.getElementById(
            "saveRecoveryBackupStatus"
        );

    const restoreButton =
        document.getElementById(
            "saveRecoveryRestoreButton"
        );

    const backupRequested =
        dialog.dataset.backupRequested ===
        "true";

    // ===================================
    // 保存状態を確認できない場合
    // ===================================

    if(!current.success)
    {
        dialog.dataset.backupRequested =
            "false";

        saveRecoveryBackupSnapshot = null;

        restoreButton.disabled = true;

        status.textContent =
            "⚠ 保存状態を確認できません。";

        backupStatus.textContent =
            "保存領域へのアクセスを確認してください。";

        return;
    }

    // ===================================
    // バックアップ後の状態変化を確認
    // ===================================

    if(
        backupRequested &&
        !canRestoreFromRecoveryDialog(
            inspection,
            true,
            saveRecoveryBackupSnapshot,
            current
        )
    )
    {
        dialog.dataset.backupRequested =
            "false";

        saveRecoveryBackupSnapshot = null;

        backupStatus.textContent =
            "保存内容が変更されました。\n" +
            "バックアップを取り直してください。";
    }

    // ===================================
    // 復旧情報の状態表示
    // ===================================

    if(inspection.status === "none")
    {
        status.textContent =
            "復旧情報はありません。";
    }
    else if(inspection.status === "invalid")
    {
        status.textContent =
            "⚠ 復旧情報が破損しています。";
    }
    else if(inspection.status === "unchanged")
    {
        status.textContent =
            "保存前の状態と一致しています。";
    }
    else
    {
        status.textContent =
            "保存前から保存内容が変更されています。";
    }

    // ===================================
    // 復元ボタンを更新
    // ===================================

    restoreButton.disabled =
        !canRestoreFromRecoveryDialog(
            inspection,
            dialog.dataset.backupRequested ===
                "true",
            saveRecoveryBackupSnapshot,
            current
        );
}
// =======================================
// 復旧画面の復元可否テスト
// 本番の保存データは変更しない
// =======================================

function testRecoveryDialogConditions()
{
    const original = {
        success: true,
        slots: "SLOTS_A",
        draft: "DRAFT_A",
        recovery: "RECOVERY_A"
    };

    const changed = {
        success: true,
        slots: "SLOTS_B",
        draft: "DRAFT_A",
        recovery: "RECOVERY_A"
    };

    const cases = [
        {
            name: "no-recovery",
            inspection: { status: "none" },
            backupRequested: true,
            current: original,
            expected: false
        },
        {
            name: "invalid-recovery",
            inspection: { status: "invalid" },
            backupRequested: true,
            current: original,
            expected: false
        },
        {
            name: "unchanged",
            inspection: { status: "unchanged" },
            backupRequested: true,
            current: original,
            expected: true
        },
        {
            name: "changed",
            inspection: { status: "changed" },
            backupRequested: true,
            current: original,
            expected: true
        },
        {
            name: "modified-after-backup",
            inspection: { status: "changed" },
            backupRequested: true,
            current: changed,
            expected: false
        }
    ];

    const results = cases.map(
        test =>
        {
            const actual =
                canRestoreFromRecoveryDialog(
                    test.inspection,
                    test.backupRequested,
                    original,
                    test.current
                );

            return {
                test: test.name,
                success:
                    actual === test.expected
            };
        }
    );

    console.table(results);

    return results;
}
// =======================================
// 保存復旧操作画面
// =======================================

function showSaveRecoveryDialog()
{
    const inspection =
        inspectPendingSaveRecovery();

    if(inspection.status === "none")
    {
        alert(
            "未処理の保存復旧情報はありません。"
        );

        return;
    }

    // ===================================
    // ダイアログの生成
    // ===================================

    let dialog =
        document.getElementById(
            "saveRecoveryDialog"
        );

    if(!dialog)
    {
        dialog =
            document.createElement("dialog");

        dialog.id =
            "saveRecoveryDialog";

        dialog.style.maxWidth =
            "520px";

        dialog.style.width =
            "90%";

        dialog.style.padding =
            "20px";

        dialog.style.borderRadius =
            "10px";

        dialog.innerHTML = `
            <h3>保存データの復旧</h3>

            <p id="saveRecoveryStatus"
               style="white-space:pre-line;"></p>

            <p id="saveRecoveryBackupStatus"></p>

            <div style="
                display:flex;
                flex-wrap:wrap;
                gap:10px;
                margin-top:16px;
            ">
                <button
                    type="button"
                    id="saveRecoveryBackupButton"
                >
                    バックアップ保存
                </button>

                <button
                    type="button"
                    id="saveRecoveryRestoreButton"
                    disabled
                >
                    保存前の状態に復元
                </button>

                <button
                    type="button"
                    id="saveRecoveryCloseButton"
                >
                    閉じる
                </button>
            </div>
        `;

        document.body.appendChild(
            dialog
        );
// ===================================
// 閉じ方に関係なく監視を停止
// ===================================

dialog.addEventListener(
    "close",
    () =>
    {
        stopSaveRecoveryDialogMonitoring();
        resetSaveRecoveryBackupState();
    }
);
// ===================================
// バックアップ操作
// ===================================

document.getElementById(
    "saveRecoveryBackupButton"
).addEventListener(
    "click",
    () =>
    {
        // 保存状態を一度だけ取得
        const snapshot =
            getSaveRecoveryStorageSnapshot();

        if(!snapshot.success)
        {
            dialog.dataset.backupRequested =
                "false";

            saveRecoveryBackupSnapshot = null;

            document.getElementById(
                "saveRecoveryRestoreButton"
            ).disabled = true;

            document.getElementById(
                "saveRecoveryBackupStatus"
            ).textContent =
                "⚠ 保存状態を取得できませんでした。";

            return;
        }

        // 同じデータでバックアップを作成
        const success =
            exportLocalSaveRecoveryBackup(
                snapshot
            );

        if(!success)
        {
            dialog.dataset.backupRequested =
                "false";

            saveRecoveryBackupSnapshot = null;

            document.getElementById(
                "saveRecoveryRestoreButton"
            ).disabled = true;

            return;
        }

        // バックアップに使用した内容を記録
        saveRecoveryBackupSnapshot = {
            slots: snapshot.slots,
            draft: snapshot.draft,
            recovery: snapshot.recovery
        };

        dialog.dataset.backupRequested =
            "true";

        document.getElementById(
            "saveRecoveryBackupStatus"
        ).textContent =
            "バックアップのダウンロードを開始しました。\n" +
            "ファイルが保存されたことを確認してください。";

// 復旧画面全体の状態を更新
refreshSaveRecoveryDialog();
    }
);

// ===================================
// 復元操作
// ===================================

document.getElementById(
    "saveRecoveryRestoreButton"
).addEventListener(
    "click",
    async () =>
    {
        // 二重実行防止
        if(saveRecoveryRestoreBusy)
        {
            return;
        }

        saveRecoveryRestoreBusy = true;

        const restoreButton =
            document.getElementById(
                "saveRecoveryRestoreButton"
            );

        const backupButton =
            document.getElementById(
                "saveRecoveryBackupButton"
            );

        restoreButton.disabled = true;
        backupButton.disabled = true;

        // 復元中は画面監視を停止
        stopSaveRecoveryDialogMonitoring();

        try
        {
            // ===================================
            // 現在の保存状態を再確認
            // ===================================

            const current =
                getSaveRecoveryStorageSnapshot();

            if(!current.success)
            {
                alert(
                    "保存状態を確認できませんでした。\n" +
                    "安全のため復元を中止しました。"
                );

                resetSaveRecoveryBackupState();
                return;
            }

            const unchanged =
                saveRecoveryBackupSnapshot !== null &&
                current.slots ===
                    saveRecoveryBackupSnapshot.slots &&
                current.draft ===
                    saveRecoveryBackupSnapshot.draft &&
                current.recovery ===
                    saveRecoveryBackupSnapshot.recovery;

            if(!unchanged)
            {
                alert(
                    "バックアップ後に保存内容が変更されました。\n" +
                    "安全のため復元を中止しました。\n" +
                    "もう一度バックアップを保存してください。"
                );

                resetSaveRecoveryBackupState();
                return;
            }

// ===================================
// 復元処理
// ===================================

const result =
    await restorePendingSaveRecovery();

if(result.status === "success")
{
    return;
}

// ===================================
// キャンセル時
// ===================================

if(result.status === "cancelled")
{
    // バックアップ状態を維持する
    // ただし保存内容が変わっていれば無効化

    const latest =
        getSaveRecoveryStorageSnapshot();

    const unchanged =
        latest.success &&
        saveRecoveryBackupSnapshot !== null &&
        latest.slots ===
            saveRecoveryBackupSnapshot.slots &&
        latest.draft ===
            saveRecoveryBackupSnapshot.draft &&
        latest.recovery ===
            saveRecoveryBackupSnapshot.recovery;

    if(!unchanged)
    {
        resetSaveRecoveryBackupState();

        document.getElementById(
            "saveRecoveryBackupStatus"
        ).textContent =
            "保存内容が変更されました。\n" +
            "バックアップを取り直してください。";
    }

    return;
}

// ===================================
// キャンセル以外の未完了
// ===================================

// 復元失敗時は保存・同期を停止
stopSavingAfterRecoveryFailure(
    result.status
);

resetSaveRecoveryBackupState();
const backupStatus =
    document.getElementById(
        "saveRecoveryBackupStatus"
    );

switch(result.status)
{
    case "conflict":
        backupStatus.textContent =
            "保存内容の競合を検出しました。\n" +
            "状態を確認してバックアップを取り直してください。";
        break;

    case "rollback-failed":
        backupStatus.textContent =
            "⚠ ロールバックに失敗しました。\n" +
            "保存内容が不完全な可能性があります。\n" +
            "操作を続けず、バックアップを確認してください。";
        break;

    case "cleanup-failed":
        backupStatus.textContent =
            "⚠ 保存内容は復元されましたが、" +
            "復旧情報を削除できませんでした。\n" +
            "ページを再読み込みせず、状態を確認してください。";
        break;

    case "unavailable":
        backupStatus.textContent =
            "復元できる状態ではありません。\n" +
            "復旧情報を確認してください。";
        break;

    default:
        backupStatus.textContent =
            "復元処理に失敗しました。\n" +
            "保存内容を確認してバックアップを取り直してください。";
        break;
}
        }
        
        finally
        {
            saveRecoveryRestoreBusy = false;

            backupButton.disabled = false;

            // ダイアログが開いている場合のみ監視再開
            if(dialog.open)
            {
                refreshSaveRecoveryDialog();

                if(saveRecoveryDialogTimer === null)
                {
                    saveRecoveryDialogTimer =
                        setInterval(
                            refreshSaveRecoveryDialog,
                            1000
                        );
                }
            }
        }
    }
);
        // ===================================
        // 閉じる
        // ===================================

document.getElementById(
    "saveRecoveryCloseButton"
).addEventListener(
    "click",
    () => dialog.close()
);

    }

    // ===================================
    // 状態を毎回更新
    // ===================================

    resetSaveRecoveryBackupState();
    document.getElementById(
        "saveRecoveryBackupStatus"
    ).textContent =
        "復元する前にバックアップを保存してください。";

    const status =
        document.getElementById(
            "saveRecoveryStatus"
        );

    if(inspection.status === "invalid")
    {
        status.textContent =
            "⚠ 復旧情報が破損しています。\n" +
            "自動復元はできません。";
    }
    else
    {
        status.textContent =
            inspection.status === "unchanged"
                ? "保存前の状態と一致しています。"
                : "保存前から保存内容が変更されています。";
    }

    document.getElementById(
        "saveRecoveryRestoreButton"
    ).disabled = true;

    dialog.showModal();
// 初回表示時の状態を更新
refreshSaveRecoveryDialog();
// ===================================
// 既存の監視を停止してから開始
// ===================================

if(saveRecoveryDialogTimer !== null)
{
    clearInterval(saveRecoveryDialogTimer);
}

saveRecoveryDialogTimer =
    setInterval(
        refreshSaveRecoveryDialog,
        1000
    );
}

// 現在紐づいているスロット
let currentSaveSlot = null;
// =======================================
// セーブスロット保存の実行状態
// =======================================

const characterSlotSaveState = {
    busy: false
};
// =======================================
// 複数タブ検出
// =======================================

const multipleTabState = {

    // このタブ固有のID
    tabId: crypto.randomUUID(),

    // 通信チャンネル
    channel: null,

    // 検出した別タブ
    otherTabs: new Set(),

    // 最終応答時刻
    lastSeen: new Map(),

    // 定期確認タイマー
    timer: null

};
// =======================================
// 別タブによる保存変更の検出
// =======================================

const localSaveConflictState = {

    // 別タブで保存が変更されたか
    detected: false,

    // 変更された保存領域
    changedKeys: new Set(),

    // 最後に検出した時刻
    detectedAt: null

};
// =======================================
// ローカル保存データの更新状態
// =======================================

const localSaveRevisionState = {

    // このタブが最後に確認した保存内容
    knownValues: new Map(),

    // 初期化済みか
    initialized: false

};
// =======================================
// ローカル保存データの初期状態を記録
// =======================================

function initializeLocalSaveRevision()
{
    const keys = [
        SAVE_STORAGE_KEYS.slots,
        SAVE_STORAGE_KEYS.draft
    ];

    for(const key of keys)
    {
        localSaveRevisionState.knownValues.set(
            key,
            localStorage.getItem(key)
        );
    }

    localSaveRevisionState.initialized = true;
}
// =======================================
// 保存データが別の処理で変更されたか確認
// =======================================

function hasLocalSaveRevisionChanged(key)
{
    if(!localSaveRevisionState.initialized)
    {
        return false;
    }

    const knownValue =
        localSaveRevisionState.knownValues.get(key);

    const currentValue =
        localStorage.getItem(key);

    return !isSameLocalSaveContent(
        key,
        knownValue,
        currentValue
    );
}
// =======================================
// ローカル保存競合を登録
// =======================================

function registerLocalSaveConflict(key)
{
    localSaveConflictState.detected = true;

    localSaveConflictState.changedKeys.add(key);

    localSaveConflictState.detectedAt = Date.now();

    console.warn(
        "[ローカル保存競合]",
        "保存直前にデータの変更を検出しました。",
        key
    );

    // 競合警告を更新
    updateLocalSaveConflictWarning();

    // クラウド自動同期を停止
    stopCloudSyncForLocalConflict();
}
// =======================================
// 保存直前のローカルデータ確認
// =======================================

function checkLocalSaveRevisionBeforeWrite(key)
{
    // 初期化前は比較しない
    if(!localSaveRevisionState.initialized)
    {
        return true;
    }

    // 保存内容に変更がなければ許可
    if(!hasLocalSaveRevisionChanged(key))
    {
        return true;
    }

    // 変更があれば競合状態にする
    registerLocalSaveConflict(key);

    return false;
}
// =======================================
// ローカル保存用Web Locks
// =======================================

const LOCAL_SAVE_LOCK_NAME =
    "character-local-save-write";

// =======================================
// Web Locks対応確認
// =======================================

function isLocalSaveWebLocksAvailable()
{
    return (
        typeof navigator !== "undefined" &&
        navigator.locks != null &&
        typeof navigator.locks.request === "function"
    );
}

// =======================================
// ローカル保存用ロック取得
// =======================================

async function withLocalSaveLock(callback)
{
    if(!isLocalSaveWebLocksAvailable())
    {
        console.warn(
            "[Web Locks]",
            "この環境ではWeb Locksを利用できません。"
        );

        return {
            status: "unsupported"
        };
    }

    try
    {
        return await navigator.locks.request(
            LOCAL_SAVE_LOCK_NAME,
            {
                mode: "exclusive"
            },
            async () =>
            {
                return await callback();
            }
        );
    }
    catch(error)
    {
        console.error(
            "[Web Locks]",
            "ロック処理に失敗しました。",
            error
        );

        return {
            status: "error",
            error
        };
    }
}
// =======================================
// Web Locks対応ローカル保存
// =======================================

async function writeSaveStorageWithLock(
    key,
    data
)
{
    // Web Locks非対応なら保存しない
    if(!isLocalSaveWebLocksAvailable())
    {
        console.warn(
            "[ローカル保存]",
            "Web Locksが利用できないため保存を中止しました。"
        );

        return false;
    }

    try
    {
        return await navigator.locks.request(
            LOCAL_SAVE_LOCK_NAME,
            {
                mode: "exclusive"
            },
            () =>
            {
                // ===================================
                // ロック取得後に競合を再確認
                // ===================================

                if(!canWriteLocalSave(
                    key !== SAVE_STORAGE_KEYS.draft
                ))
                {
                    return false;
                }

                if(!checkLocalSaveRevisionBeforeWrite(key))
                {
                    if(key !== SAVE_STORAGE_KEYS.draft)
                    {
                        showLocalSaveConflictNotice();
                    }

                    return false;
                }

                // ===================================
                // 既存の保存関数を実行
                // ===================================

                return writeSaveStorage(
                    key,
                    data
                );
            }
        );
    }
    catch(error)
    {
        console.error(
            "[ローカル保存]",
            "ロック付き保存に失敗しました。",
            error
        );

        return false;
    }
}
// =======================================
// Web Locks対応セーブスロット保存
// =======================================

async function writeCharacterSaveSlotsWithLock(
    slots
)
{
    return await writeSaveStorageWithLock(
        SAVE_STORAGE_KEYS.slots,
        slots
    );
}
// =======================================
// Web Locks対応スロット更新処理
// =======================================

async function updateCharacterSaveSlotsWithLock(
    updateCallback
)
{
    if(!isLocalSaveWebLocksAvailable())
    {
        alert(
            "このブラウザーでは安全な保存処理を利用できません。"
        );

        return false;
    }

    try
    {
        return await navigator.locks.request(
            LOCAL_SAVE_LOCK_NAME,
            { mode: "exclusive" },
            () =>
            {
                // ロック取得後の競合確認
                if(!canWriteLocalSave())
                {
                    return false;
                }

                if(
                    !checkLocalSaveRevisionBeforeWrite(
                        SAVE_STORAGE_KEYS.slots
                    )
                )
                {
                    showLocalSaveConflictNotice();
                    return false;
                }

                // 最新のスロット一覧を取得
                const slots =
                    getCharacterSaveSlots();

                // 更新内容を反映
                const updated =
                    updateCallback(slots);

                if(!updated)
                {
                    return false;
                }

                // ロック取得中に保存
                return writeCharacterSaveSlots(
                    slots
                );
            }
        );
    }
    catch(error)
    {
        console.error(
            "[スロット更新]",
            error
        );

        alert(
            "保存データの更新に失敗しました。"
        );

        return false;
    }
}
// =======================================
// 差分表示：比較元の保存データを取得
// =======================================

function getComparisonCharacterData()
{
    // 保存スロットに紐づいていない
    if(currentSaveSlot === null)
    {
        return null;
    }

    const slots =
        getCharacterSaveSlots();

    const index =
        currentSaveSlot - 1;

    // スロット番号の確認
    if(
        !Number.isInteger(index) ||
        index < 0 ||
        index >= slots.length
    )
    {
        return null;
    }

    const saved =
        slots[index];

    // 保存データが存在しない
    if(!saved?.data)
    {
        return null;
    }

    // 元の保存データを変更しない
    return structuredClone(
        saved.data
    );
}
// =======================================
// 保存トランザクション共通処理
// =======================================

function executeSaveRecoveryTransaction(
    storage,
    keys,
    newSlots,
    newDraft
)
{
    const oldSlots =
        storage.getItem(keys.slots);

    const oldDraft =
        storage.getItem(keys.draft);

    const recovery = {
        version: 1,
        createdAt: new Date().toISOString(),
        oldSlots,
        oldDraft
    };

    // ===================================
    // ① 復旧情報を作成
    // ===================================

    if(
        storage.getItem(keys.recovery) !== null
    )
    {
        return {
            success: false,
            reason: "pending-recovery"
        };
    }

    try
    {
        storage.setItem(
            keys.recovery,
            JSON.stringify(recovery)
        );
// ===================================
// 復旧情報が正しく保存されたか確認
// ===================================

const savedRecovery =
    storage.getItem(keys.recovery);

if(savedRecovery === null)
{
    throw new Error(
        "復旧情報が保存されていません"
    );
}

let parsedRecovery;

try
{
    parsedRecovery =
        JSON.parse(savedRecovery);
}
catch(error)
{
    throw new Error(
        "復旧情報のJSON形式が不正です"
    );
}

if(
    parsedRecovery.version !== recovery.version ||
    parsedRecovery.oldSlots !== recovery.oldSlots ||
    parsedRecovery.oldDraft !== recovery.oldDraft
)
{
    throw new Error(
        "復旧情報の内容が一致しません"
    );
}
        
    }
catch(error)
{
    console.error(
        "[保存復旧] 復旧情報の作成失敗:",
        error
    );

    let recoveryMayRemain = true;

    try
    {
        recoveryMayRemain =
            storage.getItem(keys.recovery) !== null;
    }
    catch(checkError)
    {
        console.error(
            "[保存復旧] 復旧情報の残存確認失敗:",
            checkError
        );

        // 確認できない場合は残存の可能性あり
        recoveryMayRemain = true;
    }

    return {
        success: false,
        reason: "recovery-prepare-failed",
        recoveryMayRemain
    };
}
    // ===================================
    // ② 本体を書き込み
    // ===================================

    try
    {
        storage.setItem(
            keys.slots,
            JSON.stringify(newSlots)
        );

        storage.setItem(
            keys.draft,
            JSON.stringify(newDraft)
        );
    }
    catch(error)
    {
        // ===================================
        // ロールバック
        // ===================================

        try
        {
            if(oldSlots === null)
            {
                storage.removeItem(keys.slots);
            }
            else
            {
                storage.setItem(
                    keys.slots,
                    oldSlots
                );
            }

            if(oldDraft === null)
            {
                storage.removeItem(keys.draft);
            }
            else
            {
                storage.setItem(
                    keys.draft,
                    oldDraft
                );
            }

            // 復旧結果の確認
            if(
                storage.getItem(keys.slots) !== oldSlots ||
                storage.getItem(keys.draft) !== oldDraft
            )
            {
                throw new Error(
                    "ロールバック結果が一致しません"
                );
            }
        }
        catch(rollbackError)
        {
            return {
                success: false,
                reason: "rollback-failed"
            };
        }

        // ロールバック成功後の後処理
        try
        {
storage.removeItem(keys.recovery);

if(storage.getItem(keys.recovery) !== null)
{
    throw new Error(
        "ロールバック後の復旧情報を削除できませんでした"
    );
}
        }
        catch(cleanupError)
        {
            return {
                success: false,
                reason: "recovery-cleanup-failed"
            };
        }

        return {
            success: false,
            reason: "write-failed"
        };
    }

    // ===================================
    // ③ 正常書き込み後の確定処理
    // ===================================

    try
    {
storage.removeItem(keys.recovery);

if(storage.getItem(keys.recovery) !== null)
{
    throw new Error(
        "保存確定後の復旧情報を削除できませんでした"
    );
}
    }
    catch(error)
    {
        return {
            success: false,
            reason: "recovery-cleanup-failed"
        };
    }

    return {
        success: true,
        reason: null
    };
}
// =======================================
// 共通トランザクションの異常系テスト
// =======================================

function testSaveRecoveryTransactionCore()
{
    const scenarios = [
        {
            name: "normal",
            failures: [],
            expected: "success"
        },
        {
            name: "prepare-failed",
            failures: ["recovery:set"],
            expected: "recovery-prepare-failed"
        },
        {
            name: "slots-failed",
            failures: ["slots:set"],
            expected: "write-failed"
        },
        {
            name: "draft-failed",
            failures: ["draft:set"],
            expected: "write-failed"
        },
        {
            name: "rollback-failed",
            failures: ["draft:set", "slots:rollback"],
            expected: "rollback-failed"
        },
        {
            name: "cleanup-failed",
            failures: ["recovery:remove"],
            expected: "recovery-cleanup-failed"
        },
        {
            name: "prepare-not-persisted",
            failures: ["recovery:ignore-set"],
            expected: "recovery-prepare-failed"
        },
        {
            name: "prepare-partial-write",
            failures: ["recovery:partial-set"],
            expected: "recovery-prepare-failed"
        },
        {
            name: "cleanup-not-removed",
            failures: ["recovery:ignore-remove"],
            expected: "recovery-cleanup-failed"
        }
    ];

    const results = [];

    for(const scenario of scenarios)
    {
        const data = new Map([
            ["slots", "OLD_SLOTS"],
            ["draft", "OLD_DRAFT"]
        ]);

        const writes = {
            slots: 0,
            draft: 0
        };

        const storage = {
            getItem(key)
            {
                return data.has(key)
                    ? data.get(key)
                    : null;
            },

setItem(key, value)
{
    if(key === "slots" || key === "draft")
    {
        writes[key]++;

        // ===================================
        // 初回の本体書き込みだけ失敗させる
        // ===================================

        if(
            scenario.failures.includes(
                `${key}:set`
            ) &&
            writes[key] === 1
        )
        {
            throw new Error(
                "模擬書き込み失敗"
            );
        }

        // ===================================
        // ロールバック時だけ失敗させる
        // ===================================

        if(
            scenario.failures.includes(
                `${key}:rollback`
            ) &&
            writes[key] > 1
        )
        {
            throw new Error(
                "模擬ロールバック失敗"
            );
        }
    }
    else if(
        scenario.failures.includes(
            `${key}:set`
        )
    )
    {
        throw new Error(
            "模擬書き込み失敗"
        );
    }
// ===================================
// 書き込みが反映されないケース
// ===================================

if(
    scenario.failures.includes(
        `${key}:ignore-set`
    )
)
{
    return;
}
// ===================================
// 書き込み後にエラーが発生するケース
// ===================================

if(
    scenario.failures.includes(
        `${key}:partial-set`
    )
)
{
    data.set(key, value);

    throw new Error(
        "模擬部分書き込み失敗"
    );
}
    data.set(key, value);
},
removeItem(key)
{
    if(
        scenario.failures.includes(
            `${key}:remove`
        )
    )
    {
        throw new Error(
            "模擬削除失敗"
        );
    }

    // ===================================
    // 削除が反映されないケース
    // ===================================

    if(
        scenario.failures.includes(
            `${key}:ignore-remove`
        )
    )
    {
        return;
    }

    data.delete(key);
}
        };

        const result =
            executeSaveRecoveryTransaction(
                storage,
                {
                    slots: "slots",
                    draft: "draft",
                    recovery: "recovery"
                },
                { test: "NEW_SLOTS" },
                { test: "NEW_DRAFT" }
            );

results.push({
    test: scenario.name,

    success:
        result.reason === scenario.expected ||
        (
            scenario.expected === "success" &&
            result.success === true
        ),

    actual:
        result.reason ?? "success",

    recoveryMayRemain:
        result.recoveryMayRemain ?? null
});
    }

    console.table(results);

    return results;
}
// =======================================
// 復元結果分類テスト
// 本番の保存データは変更しない
// =======================================
function testSaveRecoveryResultClassification()
{
    const cases = [
        {
            status: "success",
            expected: "success"
        },
        {
            status: "cancelled",
            expected: "cancelled"
        },
        {
            status: "conflict",
            expected: "conflict"
        },
        {
            status: "unavailable",
            expected: "unavailable"
        },
        {
            status: "failed",
            expected: "failed"
        },
        {
            status: "rollback-failed",
            expected: "rollback-failed"
        },
        {
            status: "cleanup-failed",
            expected: "cleanup-failed"
        }
    ];

    const results = cases.map(test =>
    {
        const result = {
            status: test.status
        };

        return {
            test: test.status,
            success:
                result.status === test.expected
        };
    });

    console.table(results);

    return results;
}
// =======================================
// 保存復元の異常系テスト
// 本番のlocalStorageは変更しない
// =======================================
function testSaveRecoveryRestoreFailures()
{
    const scenarios = [
        {
            name: "normal",
            failure: null,
            expected: "success"
        },
        {
            name: "slots-write-failed",
            failure: "slots-write",
            expected: "failed"
        },
        {
            name: "draft-write-failed",
            failure: "draft-write",
            expected: "failed"
        },
        {
            name: "rollback-failed",
            failure: "rollback",
            expected: "rollback-failed"
        },
        {
            name: "cleanup-failed",
            failure: "cleanup",
            expected: "cleanup-failed"
        },
        {
            name: "cleanup-not-removed",
            failure: "cleanup-ignore",
            expected: "cleanup-failed"
        }
    ];

    function runScenario(failure)
    {
        const data = new Map([
            [
                SAVE_STORAGE_KEYS.slots,
                "CURRENT_SLOTS"
            ],
            [
                SAVE_STORAGE_KEYS.draft,
                "CURRENT_DRAFT"
            ],
            [
                SAVE_RECOVERY_KEY,
                "RECOVERY_DATA"
            ]
        ]);

        const original = {
            slots: data.get(
                SAVE_STORAGE_KEYS.slots
            ),
            draft: data.get(
                SAVE_STORAGE_KEYS.draft
            )
        };

        let writeCount = 0;

        // ===================================
        // 仮の保存領域
        // ===================================
        const storage = {
            getItem(key)
            {
                return data.has(key)
                    ? data.get(key)
                    : null;
            },

            setItem(key, value)
            {
                if(
                    key === SAVE_STORAGE_KEYS.slots
                )
                {
                    writeCount++;

                    if(
                        failure === "slots-write" &&
                        writeCount === 1
                    )
                    {
                        throw new Error(
                            "模擬スロット書き込み失敗"
                        );
                    }
                }

                if(
                    key === SAVE_STORAGE_KEYS.draft
                )
                {
                    if(
                        (
                            failure === "draft-write" ||
                            failure === "rollback"
                        ) &&
                        writeCount === 1
                    )
                    {
                        throw new Error(
                            "模擬編集中データ書き込み失敗"
                        );
                    }

                    if(
                        failure === "rollback" &&
                        writeCount === 2
                    )
                    {
                        throw new Error(
                            "模擬ロールバック失敗"
                        );
                    }
                }

                data.set(key, value);
            },

            removeItem(key)
            {
                if(key === SAVE_RECOVERY_KEY)
                {
                    if(failure === "cleanup")
                    {
                        throw new Error(
                            "模擬削除失敗"
                        );
                    }

                    if(failure === "cleanup-ignore")
                    {
                        return;
                    }
                }

                data.delete(key);
            }
        };

        // ===================================
        // ① 復元処理
        // ===================================
        try
        {
            writeSaveRecoveryValues(
                "RESTORED_SLOTS",
                "RESTORED_DRAFT",
                storage
            );
        }
        catch(error)
        {
            // ===================================
            // ② ロールバック
            // ===================================
            try
            {
                writeSaveRecoveryValues(
                    original.slots,
                    original.draft,
                    storage
                );
            }
            catch(rollbackError)
            {
                return {
                    status: "rollback-failed",
                    data
                };
            }

            return {
                status: "failed",
                data
            };
        }

        // ===================================
        // ③ 復旧情報削除
        // ===================================
        try
        {
            clearSaveRecoveryVerified(
                storage
            );
        }
        catch(error)
        {
            return {
                status: "cleanup-failed",
                data
            };
        }

        return {
            status: "success",
            data
        };
    }

const results = scenarios.map(scenario =>
{
    const result =
        runScenario(scenario.failure);

    const slots =
        result.data.get(
            SAVE_STORAGE_KEYS.slots
        );

    const draft =
        result.data.get(
            SAVE_STORAGE_KEYS.draft
        );

    const recoveryExists =
        result.data.has(
            SAVE_RECOVERY_KEY
        );

    // ===================================
    // 結果ごとの期待状態
    // ===================================

    let expectedSlots;
    let expectedDraft;
    let expectedRecovery;

    switch(scenario.name)
    {
        case "normal":
            expectedSlots = "RESTORED_SLOTS";
            expectedDraft = "RESTORED_DRAFT";
            expectedRecovery = false;
            break;

        case "slots-write-failed":
        case "draft-write-failed":
            expectedSlots = "CURRENT_SLOTS";
            expectedDraft = "CURRENT_DRAFT";
            expectedRecovery = true;
            break;

        case "rollback-failed":
            // ロールバック途中で停止するため、
            // 保存内容は保証できない
            expectedSlots = null;
            expectedDraft = null;
            expectedRecovery = true;
            break;

        case "cleanup-failed":
        case "cleanup-not-removed":
            expectedSlots = "RESTORED_SLOTS";
            expectedDraft = "RESTORED_DRAFT";
            expectedRecovery = true;
            break;
    }

    const contentMatches =
        scenario.name === "rollback-failed"
            ? true
            : slots === expectedSlots &&
              draft === expectedDraft;

    const success =
        result.status === scenario.expected &&
        contentMatches &&
        recoveryExists === expectedRecovery;

    return {
        test: scenario.name,
        success,
        actual: result.status,
        slots,
        draft,
        recoveryExists
    };
});
    console.table(results);

    return results;
}
// =======================================
// JSONインポート用の安全な書き込み
// =======================================

async function writeCharacterImportWithLock(
    data,
    canProceed = () => true,
    onFailure = null
)
{
if(!isLocalSaveWebLocksAvailable())
{
    console.warn(
        "[JSONインポート]",
        "Web Locksが利用できません。"
    );

    if(typeof onFailure === "function")
    {
        onFailure("unsupported");
    }

    return false;
}
    try
    {
        return await navigator.locks.request(
            LOCAL_SAVE_LOCK_NAME,
            { mode: "exclusive" },
            () =>
            {
// ===================================
// ロック取得後の中止判定
// ===================================

const proceedResult = canProceed();

// true 以外は中止
if(proceedResult !== true)
{
    // ===================================
    // 中止理由を取得
    // ===================================

    const reason =
        typeof proceedResult === "string"
            ? proceedResult
            : "cancelled";

    console.warn(
        "[ローカル保存]",
        "ロック待機中に処理が中止されました。",
        reason
    );

    // ===================================
    // 呼び出し元へ中止理由を通知
    // ===================================

    if(typeof onFailure === "function")
    {
        onFailure(reason);
    }

    return false;
}
                // ===================================
                // ロック取得後の競合確認
                // ===================================

if(!canWriteLocalSave())
{
    if(typeof onFailure === "function")
    {
        onFailure("local-conflict");
    }

    return false;
}
                const keys = [
                    SAVE_STORAGE_KEYS.slots,
                    SAVE_STORAGE_KEYS.draft
                ];

                for(const key of keys)
                {
                    if(
                        !checkLocalSaveRevisionBeforeWrite(
                            key
                        )
                    )
                    {
                        showLocalSaveConflictNotice();
if(typeof onFailure === "function")
{
    onFailure("local-conflict");
}
                        return false;
                    }
                }

                // ===================================
                // 現在の保存状態を退避
                // ===================================

                const oldSlots =
                    localStorage.getItem(
                        SAVE_STORAGE_KEYS.slots
                    );

                const oldDraft =
                    localStorage.getItem(
                        SAVE_STORAGE_KEYS.draft
                    );
// ===================================
// 未処理の復旧情報がある場合は書き込み禁止
// ===================================

if(!canWriteWithoutPendingRecovery())
{
    if(typeof onFailure === "function")
    {
        onFailure("pending-recovery");
    }

    return false;
}
// ===================================
// 共通トランザクション処理
// ===================================

const result =
    executeSaveRecoveryTransaction(
        localStorage,
        {
            slots: SAVE_STORAGE_KEYS.slots,
            draft: SAVE_STORAGE_KEYS.draft,
            recovery: SAVE_RECOVERY_KEY
        },
        data.slots,
        data.draft
    );

if(!result.success)
{
if(
    result.reason === "rollback-failed" ||
    result.reason === "recovery-cleanup-failed" ||
    result.reason === "recovery-prepare-failed"
)
    {
        characterAutoSaveReady = false;
    }
if(typeof onFailure === "function")
{
    onFailure(
        result.reason,
        {
            recoveryMayRemain:
                result.recoveryMayRemain ?? null
        }
    );
}
    return false;
}
                // ===================================
                // 保存成功後の既知状態を更新
                // ===================================

                if(localSaveRevisionState.initialized)
                {
                    for(const key of keys)
                    {
                        localSaveRevisionState.knownValues.set(
                            key,
                            localStorage.getItem(key)
                        );
                    }
                }

                return true;
            }
        );
    }
catch(error)
{
    console.error(
        "[JSONインポート]",
        "ロック処理に失敗:",
        error
    );

    if(typeof onFailure === "function")
    {
        onFailure("lock-failed");
    }

    return false;
}
}

// =======================================
// Web Locksエラー分類テスト
// 実際の保存データは変更しない
// =======================================

async function testCharacterImportFailureReasons()
{
    const results = [];

    // ===================================
    // ① 中止理由テスト
    // ===================================

    let reason1 = null;

    const result1 =
        await writeCharacterImportWithLock(
            null,
            () => "local-changed",
            reason =>
            {
                reason1 = reason;
            }
        );

    results.push({
        test: "local-changed",
        success:
            result1 === false &&
            reason1 === "local-changed"
    });

    // ===================================
    // ② ローカル競合テスト
    // ===================================

    let reason2 = null;

    const result2 =
        await writeCharacterImportWithLock(
            null,
            () => "local-conflict",
            reason =>
            {
                reason2 = reason;
            }
        );

    results.push({
        test: "local-conflict",
        success:
            result2 === false &&
            reason2 === "local-conflict"
    });

    // ===================================
    // ③ キャンセルテスト
    // ===================================

    let reason3 = null;

    const result3 =
        await writeCharacterImportWithLock(
            null,
            () => "cancelled",
            reason =>
            {
                reason3 = reason;
            }
        );

    results.push({
        test: "cancelled",
        success:
            result3 === false &&
            reason3 === "cancelled"
    });

    console.table(results);

    return results;
}
// =======================================
// Web Locks動作確認用
// =======================================

async function testLocalSaveLock()
{
    return await withLocalSaveLock(
        async () =>
        {
            const start = Date.now();

            console.log(
                "[Web Locks]",
                "ロック取得",
                start
            );

            await new Promise(
                resolve => setTimeout(resolve, 3000)
            );

            console.log(
                "[Web Locks]",
                "ロック解放",
                Date.now()
            );

            return {
                status: "success"
            };
        }
    );
}
// =======================================
// ローカル保存データの実質的な比較
// =======================================

function isSameLocalSaveContent(
    key,
    oldValue,
    newValue
)
{
    // 完全一致
    if(oldValue === newValue)
    {
        return true;
    }

    // 追加・削除は変更として扱う
    if(
        oldValue === null ||
        newValue === null
    )
    {
        return false;
    }

    try
    {
        const oldData =
            JSON.parse(oldValue);

        const newData =
            JSON.parse(newValue);

        // ===================================
        // 編集中データ
        // ===================================

        if(key === SAVE_STORAGE_KEYS.draft)
        {
            return isSameJsonData(
                {
                    currentSaveSlot:
                        oldData.currentSaveSlot,

                    data:
                        normalizeCharacterForComparison(
                            oldData.data
                        )
                },
                {
                    currentSaveSlot:
                        newData.currentSaveSlot,

                    data:
                        normalizeCharacterForComparison(
                            newData.data
                        )
                }
            );
        }

        // ===================================
        // セーブスロット
        // ===================================

        if(key === SAVE_STORAGE_KEYS.slots)
        {
            return isSameJsonData(
                oldData.map(
                    normalizeSaveSlotForComparison
                ),
                newData.map(
                    normalizeSaveSlotForComparison
                )
            );
        }

        return oldValue === newValue;
    }
    catch(error)
    {
        console.error(
            "ローカル保存データ比較失敗:",
            error
        );

        // 比較できない場合は変更扱い
        return false;
    }
}
// =======================================
// ローカル保存競合時にクラウド同期を停止
// =======================================

function stopCloudSyncForLocalConflict()
{
    const message =
        "⚠ 別タブで保存データが変更されました。\n" +
        "クラウド自動同期を停止しました。\n" +
        "内容を確認してから再読み込みしてください。";

    // 双方向自動同期を停止
    if(
        cloudAutoSyncState.enabled ||
        cloudAutoSyncState.starting ||
        cloudAutoSyncState.busy
    )
    {
        stopCloudAutoSync(
            message,
            true
        );
    }

    // 旧方式の自動アップロードを停止
    if(
        cloudAutoUploadState.enabled ||
        cloudAutoUploadState.starting ||
        cloudAutoUploadState.busy
    )
    {
        stopCloudAutoUpload(
            message
        );
    }

    // 旧方式の自動ダウンロードを停止
    if(
        cloudAutoDownloadState.enabled ||
        cloudAutoDownloadState.starting ||
        cloudAutoDownloadState.busy
    )
    {
        stopCloudAutoDownload(
            message
        );
    }
}
// =======================================
// 別タブによる保存変更を監視
// =======================================

function initializeLocalSaveConflictDetection()
{
    window.addEventListener(
        "storage",
        event =>
        {
            const targetKeys = [
                SAVE_STORAGE_KEYS.slots,
                SAVE_STORAGE_KEYS.draft
            ];

            if(
                !targetKeys.includes(event.key)
            )
            {
                return;
            }

// ===================================
// 実質的な保存内容が同じなら無視
// ===================================

if(
    isSameLocalSaveContent(
        event.key,
        event.oldValue,
        event.newValue
    )
)
{
    return;
}

            localSaveConflictState.detected = true;

            localSaveConflictState.changedKeys.add(
                event.key
            );

            localSaveConflictState.detectedAt =
                Date.now();
            // クラウド自動同期も停止
            stopCloudSyncForLocalConflict();
            console.warn(
                "[ローカル保存競合]",
                "別タブで保存データが変更されました。",
                event.key
            );

            updateLocalSaveConflictWarning();
        }
    );
}
// =======================================
// ローカル保存競合警告の表示
// =======================================

function updateLocalSaveConflictWarning()
{
    const warning =
        document.getElementById(
            "localSaveConflictWarning"
        );

    if(!warning)
    {
        return;
    }

    const conflict =
        localSaveConflictState.detected;

warning.hidden =
    !conflict ||
    getSaveWarningPriority() === "recovery";
    
    if(conflict)
    {
        warning.textContent =
            "⚠ 別タブで保存データが変更されました。\n" +
            "このタブには古いデータが残っている可能性があります。\n" +
            "保存操作を続ける前に内容を確認してください。";
    }
}
// =======================================
// 複数タブ警告の表示更新
// =======================================

function updateMultipleTabWarning()
{
    const warning =
        document.getElementById(
            "multipleTabWarning"
        );

    if(!warning)
    {
        return;
    }

    const count =
        multipleTabState.otherTabs.size;

    warning.hidden = count === 0;

    if(count > 0)
    {
        warning.textContent =
            "⚠ 同じアプリが別のタブでも開かれています。\n" +
            "同時編集すると保存データが上書きされる可能性があります。";
    }
}
// =======================================
// 複数タブの通信処理
// =======================================

function initializeMultipleTabDetection()
{
    if(!("BroadcastChannel" in window))
    {
        console.warn(
            "BroadcastChannelが利用できません"
        );

        return;
    }

    const multi = multipleTabState;

    multi.channel =
        new BroadcastChannel(
            "character-save-tabs"
        );

    // ===================================
    // 別タブからのメッセージ
    // ===================================

    multi.channel.onmessage = event =>
    {
        const message = event.data;

        if(
            !message ||
            message.tabId === multi.tabId
        )
        {
            return;
        }

        // 別タブを検出
        if(
            message.type === "hello" ||
            message.type === "alive"
        )
        {
            multi.otherTabs.add(
                message.tabId
            );

            multi.lastSeen.set(
                message.tabId,
                Date.now()
            );

            // 新しいタブへ応答
            if(message.type === "hello")
            {
                multi.channel.postMessage({
                    type: "alive",
                    tabId: multi.tabId
                });
            }
        }

        // 別タブが閉じた
        if(message.type === "bye")
        {
            multi.otherTabs.delete(
                message.tabId
            );

            multi.lastSeen.delete(
                message.tabId
            );
        }

        updateMultipleTabWarning();
    };

    // ===================================
    // 起動時に存在を通知
    // ===================================

    multi.channel.postMessage({
        type: "hello",
        tabId: multi.tabId
    });

    // ===================================
    // 定期的に生存通知
    // ===================================

    multi.timer = setInterval(
        () =>
        {
            const now = Date.now();

            multi.channel.postMessage({
                type: "alive",
                tabId: multi.tabId
            });

            // 応答が途絶えたタブを削除
            for(
                const [tabId, lastTime]
                of multi.lastSeen
            )
            {
                if(now - lastTime > 15000)
                {
                    multi.lastSeen.delete(tabId);
                    multi.otherTabs.delete(tabId);
                }
            }

            updateMultipleTabWarning();
        },
        5000
    );

    // ===================================
    // タブを閉じるとき
    // ===================================

window.addEventListener(
    "pagehide",
    () =>
    {
        // 別タブへ終了通知
        multi.channel?.postMessage({
            type: "bye",
            tabId: multi.tabId
        });

        // 同期担当ロックを解放
        releaseCloudAutoSyncTabLock();
    }
);
}
// =======================================
// Supabase接続設定
// =======================================

const SUPABASE_URL =
    "https://kgxgoffclzbaiibazihi.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_R8o9CYSfE5kDX6SrYo2-vQ_eG4RcJrJ";

// Supabaseクライアント
const cloudSupabase =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY,
        {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        }
    );
// =======================================
// 保存データを読み込む
// =======================================

function readSaveStorage(key, fallback)
{
    try
    {
        const text = localStorage.getItem(key);

        if(text === null)
        {
            return fallback;
        }

        return JSON.parse(text);
    }
    catch(error)
    {
        console.error(
            "保存データの読み込みに失敗:",
            error
        );

        return fallback;
    }
}
// =======================================
// ローカル保存競合の通知
// =======================================

let localSaveConflictNoticeShown = false;

function showLocalSaveConflictNotice()
{
    // 同じ警告を何度も表示しない
    if(localSaveConflictNoticeShown)
    {
        return;
    }

    localSaveConflictNoticeShown = true;

    alert(
        "⚠ 別のタブで保存データが更新されています。\n\n" +
        "このタブからの保存は停止しています。\n" +
        "編集内容を確認してから、ページを再読み込みしてください。"
    );
}
// =======================================
// ローカル保存の競合確認
// =======================================

function canWriteLocalSave(
    notify = true
)
{
// ===================================
// 保存復旧による停止状態を確認
// ===================================

if(isSaveRecoveryStopped())
{
    console.warn(
        "[ローカル保存]",
        "保存復旧の停止状態により保存を中止しました。"
    );

    return false;
}
    if(!localSaveConflictState.detected)
    {
        return true;
    }

    console.warn(
        "[ローカル保存]",
        "別タブで保存内容が変更されているため、保存を中止しました。"
    );

    // 画面上の警告を更新
    updateLocalSaveConflictWarning();

    // 手動保存の場合だけ通知
    if(notify)
    {
        showLocalSaveConflictNotice();
    }

    return false;
}
// =======================================
// 保存データを書き込む
// =======================================

function writeSaveStorage(key, data)
{
// ===================================
// 未処理の復旧情報がある場合は保存禁止
// ===================================

if(!canWriteWithoutPendingRecovery())
{
    return false;
}
    
// ===================================
// 別タブによる変更があれば保存しない
// ===================================

if(!canWriteLocalSave(
    key !== SAVE_STORAGE_KEYS.draft
))
{
    return false;
}
// ===================================
// 保存直前に実際の保存内容を確認
// ===================================

if(!checkLocalSaveRevisionBeforeWrite(key))
{
    // 手動保存の場合だけ通知
    if(key !== SAVE_STORAGE_KEYS.draft)
    {
        showLocalSaveConflictNotice();
    }

    return false;
}
    try
    {
localStorage.setItem(
    key,
    JSON.stringify(data)
);

// 保存成功後に、このタブの既知状態を更新
if(localSaveRevisionState.initialized)
{
    localSaveRevisionState.knownValues.set(
        key,
        localStorage.getItem(key)
    );
}

return true;
    }
    catch(error)
    {
        console.error(
            "保存データの書き込みに失敗:",
            error
        );

        alert(
            "保存に失敗しました。ブラウザーの保存領域を確認してください。"
        );

        return false;
    }
}
// =======================================
// セーブスロットの安全な書き込み
// =======================================

function writeCharacterSaveSlots(slots)
{
    // ===================================
    // ローカル保存競合を確認
    // ===================================

    if(!canWriteLocalSave())
    {
        return false;
    }

    // ===================================
    // 保存データを書き込む
    // ===================================

    const success =
        writeSaveStorage(
            SAVE_STORAGE_KEYS.slots,
            slots
        );

    if(!success)
    {
        console.warn(
            "[セーブスロット]",
            "保存処理が中止されました。"
        );

        return false;
    }

    return true;
}

// =======================================
// 初期化
// =======================================

window.onload = async () =>
{
    await loadNpcData();

    await loadRaceData();

    await loadJobData();

    await loadItemData();

    await loadGolemModData();

    await loadSkillData();

    await loadSuperRareData();

    // スキル逆引き索引を生成
    buildSkillReverseIndex();
    
    createNpcSelect();

    createNpcPeriodSelect();

    createRaceSelect();

    createPreviousJobSelect();

    createCurrentJobSelect();

    createMaterialSelect();

    createStatSelects();

    createPersonality1Select();

    createPersonality2Select();

    initializeLevelInput();
    
    createActionRateControls();
    setupEventListeners();
    createPartySettingsControls();
    updateNpcPeriods(
        "ユーザーメイク"
    );

    updateCharacterCreation();

    createSelectPreview(
        "personality1Select",
        getPersonalityPreviewItem
    );
// 個性2
createSelectPreview(
    "personality2Select",
    getPersonalityPreviewItem
);

// 魔造素材
createSelectPreview(
    "materialSelect",
    getPersonalityPreviewItem
);
// 前職
createSelectPreview(
    "previousJobSelect",
    option =>
        getJobPreviewItem(
            option,
            "previousJob"
        )
);

// 現職
createSelectPreview(
    "currentJobSelect",
    option =>
        getJobPreviewItem(
            option,
            "currentJob"
        )
);
// 種族
createSelectPreview(
    "raceSelect",
    getRacePreviewItem
);
// NPC
createSelectPreview(
    "npcSelect",
    () => null
);

// 進行度
createSelectPreview(
    "npcPeriodSelect",
    () => null
);
// =======================================
// 基本能力値の装備補正表示を生成
// =======================================

createBaseStatBonusDisplays();

// ===================================
// 起動時の保存復旧状態確認
// ===================================

if(!canResumeSavingAfterRecovery())
{
    saveRecoveryStopState.stopped = true;
    saveRecoveryStopState.reason =
        "recovery-not-resolved";

updateAllSaveWarnings();

    characterAutoSaveReady = false;
}
else
{
    saveRecoveryStopState.stopped = false;
    saveRecoveryStopState.reason = null;

updateAllSaveWarnings();
}

// ローカル保存データの初期状態を記録
initializeLocalSaveRevision();

// 別タブによる保存変更を監視
initializeLocalSaveConflictDetection();

// 保存復旧情報の変更監視
initializeSaveRecoveryStorageMonitor();

// 複数タブ検出
initializeMultipleTabDetection();

// セーブ・ロードボタン
initializeCharacterSaveButtons();

// 編集中データの自動保存・復元
initializeCharacterDraftPersistence();

// クラウド認証
await initializeCloudAuth();

// クラウド保存操作
initializeCloudSaveButtons();

// 双方向自動同期の自動再開
await resumeCloudAutoSync();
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
async function loadItemData()
{
    const response =
        await fetch(
            "./data/装備.json"
        );

    itemData =
        await response.json();
}
async function loadGolemModData()
{
    const response =
        await fetch(
            "./data/ゴーレム改造.json"
        );

    golemModData =
        await response.json();

    console.log(
        "ゴーレム改造読込",
        golemModData.length
    );
}
async function loadSkillData()
{
    const response =
        await fetch(
            "./data/スキル.json"
        );

    if(!response.ok)
    {
        throw new Error(
            `スキル.json読み込み失敗: ${response.status}`
        );
    }

    skillData =
        await response.json();

    console.log(
        "スキル読込完了",
        skillData.length
    );
}
// =======================================
// 超レア称号JSONの読み込み
// =======================================

async function loadSuperRareData()
{
    const response =
        await fetch("./data/超レア.json");

    if(!response.ok)
    {
        throw new Error(
            `超レア.jsonの読み込みに失敗しました: ${response.status}`
        );
    }

    const data =
        await response.json();

    if(!Array.isArray(data))
    {
        throw new Error(
            "超レア.jsonが配列形式ではありません"
        );
    }

    superRareData = data;

    console.log(
        `超レア称号を${superRareData.length}件読み込みました`
    );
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
    select.value = "ユーザーメイク";
    state.npc = "ユーザーメイク";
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

function createCurrentJobSelect()
{
    const select =
        document.getElementById(
            "currentJobSelect"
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
function createMaterialSelect()
{
    const select =
        document.getElementById(
            "materialSelect"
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
function createStatSelects()
{
    const ids = [

        "strengthSelect",

        "intelligenceSelect",

        "spiritSelect",

        "vitalitySelect",

        "agilitySelect",

        "luckSelect"
    ];

    ids.forEach(
        id =>
        {
            const select =
                document.getElementById(id);

            select.innerHTML = "";

            select.disabled = true;
        }
    );
}
function createPersonality1Select()
{
    const select =
        document.getElementById(
            "personality1Select"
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
function createPersonality2Select()
{
    const select =
        document.getElementById(
            "personality2Select"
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
function initializeLevelInput()
{
    const input =
        document.getElementById(
            "levelInput"
        );

    input.value = "1";
}
// =======================================
// 行動率設定UI
// =======================================

function createActionRateControls()
{
    // 二重生成を防止
    if(document.getElementById("actionRateArea"))
    {
        return;
    }

    const equipmentArea =
        document.getElementById(
            "normalEquipmentArea"
        );

    if(!equipmentArea)
    {
        console.warn(
            "通常装備欄が見つかりません"
        );
        return;
    }

    // ===================================
    // 設定項目
    // ===================================

    const settings = [
        {
            key: "attackActionRate",
            label: "攻撃行動率",
            min: 0,
            max: 100
        },
        {
            key: "priestMagicRate",
            label: "僧侶魔法使用率",
            min: 0,
            max: 100
        },
        {
            key: "mageMagicRate",
            label: "魔法使い魔法使用率",
            min: 0,
            max: 100
        },
        {
            key: "dragonBreathRate",
            label: "ドラゴンブレス使用率",
            min: 30,
            max: 70
        }
    ];

    // ===================================
    // 全体の領域を作成
    // ===================================

    const area =
        document.createElement("section");

    area.id = "actionRateArea";
    area.className = "action-rate-area";

    const heading =
        document.createElement("h3");

    heading.textContent = "行動率設定";

    area.appendChild(heading);

    // ===================================
    // 数値補正
    // ===================================

    function normalizeRate(value, min, max)
    {
        const number = Number(value);

        if(!Number.isFinite(number))
        {
            return min;
        }

        return Math.max(
            min,
            Math.min(
                max,
                Math.round(number)
            )
        );
    }

    // ===================================
    // 各項目を生成
    // ===================================

    settings.forEach(
        setting =>
        {
            const row =
                document.createElement("div");

            row.className =
                "action-rate-row";

            // ラベル
            const label =
                document.createElement("label");

            label.className =
                "action-rate-label";

            label.textContent =
                setting.label;

            // スライダー
            const slider =
                document.createElement("input");

            slider.type = "range";

            slider.id =
                `${setting.key}Slider`;

            slider.min = setting.min;
            slider.max = setting.max;
            slider.step = 1;

            slider.className =
                "action-rate-slider";

            slider.setAttribute(
                "aria-label",
                setting.label
            );

            // 数値入力
            const numberInput =
                document.createElement("input");

            numberInput.type = "number";

            numberInput.id =
                `${setting.key}Input`;

            numberInput.min = setting.min;
            numberInput.max = setting.max;
            numberInput.step = 1;

            numberInput.inputMode = "numeric";

            numberInput.className =
                "action-rate-number";

            label.htmlFor = numberInput.id;

            // %表示
            const percent =
                document.createElement("span");

            percent.textContent = "%";

            // ===================================
            // 値の反映
            // ===================================

            function setValue(value)
            {
                const corrected =
                    normalizeRate(
                        value,
                        setting.min,
                        setting.max
                    );

                state[setting.key] =
                    corrected;

                slider.value =
                    String(corrected);

                numberInput.value =
                    String(corrected);
            }

            // 初期値
            setValue(
                state[setting.key]
            );

            // ===================================
            // スライダー操作
            // ===================================

            slider.addEventListener(
                "input",
                () =>
                {
                    setValue(
                        slider.value
                    );
                }
            );

            // ===================================
            // 数値の直接入力
            // ===================================

            numberInput.addEventListener(
                "input",
                () =>
                {
                    // 入力途中の空欄は許可
                    if(
                        numberInput.value === "" ||
                        numberInput.validity.badInput
                    )
                    {
                        return;
                    }

                    const value =
                        Number(numberInput.value);

                    if(!Number.isFinite(value))
                    {
                        return;
                    }

                    // 入力中も範囲内の値を反映
                    const corrected =
                        normalizeRate(
                            value,
                            setting.min,
                            setting.max
                        );

                    state[setting.key] =
                        corrected;

                    slider.value =
                        String(corrected);
                }
            );

            // 入力確定時に補正
            numberInput.addEventListener(
                "change",
                () =>
                {
                    setValue(
                        numberInput.value
                    );
                }
            );

            // ===================================
            // 画面へ追加
            // ===================================

            const inputArea =
                document.createElement("div");

            inputArea.className =
                "action-rate-inputs";

            inputArea.append(
                slider,
                numberInput,
                percent
            );

            row.append(
                label,
                inputArea
            );

            area.appendChild(row);
        }
    );

// =======================================
// 行動率設定欄を指定位置へ配置
// =======================================

const mount =
    document.getElementById(
        "actionRateMount"
    );

mount.appendChild(area);
}
function clearGolemArea()
{
    const area =
        document.getElementById(
            "golemArea"
        );

    area.innerHTML = "";
}
function resetGolemMods()
{
    state.golemMods = [];

    state.collapsedGolemGroups = {};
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
    document
    .getElementById(
        "previousJobSelect"
    )
    .addEventListener(
        "change",
        previousJobChanged
    );
    document
    .getElementById(
        "raceSelect"
    )
    .addEventListener(
        "change",
        raceChanged
    );
    document
    .getElementById(
        "materialSelect"
    )
    .addEventListener(
        "change",
        materialChanged
    );
    document
    .getElementById(
        "currentJobSelect"
    )
    .addEventListener(
        "change",
        currentJobChanged
    );
    document
    .getElementById(
        "personality1Select"
    )
    .addEventListener(
        "change",
        personality1Changed
    );
    document
    .getElementById(
        "personality2Select"
    )
    .addEventListener(
        "change",
        personality2Changed
    );
    document
    .getElementById(
        "resetGolemButton"
    )
    .addEventListener(
        "click",
        resetGolemButtonClicked
    );
    document
    .getElementById(
        "closePopupButton"
    )
    .addEventListener(
        "click",
        closeEquipmentPopup
    );
    document
    .getElementById(
        "levelInput"
    )
    .addEventListener(
        "change",
        levelChanged
    );
    [
    "strengthSelect",

    "intelligenceSelect",

    "spiritSelect",

    "vitalitySelect",

    "agilitySelect",

    "luckSelect"
    ]
.forEach(
    id =>
    {
        document
        .getElementById(id)
        .addEventListener(
            "change",
            statChanged
        );
    }
);
document
    .getElementById("tooltip")
    .addEventListener(
        "mouseleave",
        hideTooltip
    );
const skillTooltip =
    document.getElementById(
        "skillTooltip"
    );

// 二段目へ入ったとき
skillTooltip.addEventListener(
    "mouseenter",
    () =>
    {
        clearTimeout(tooltipHideTimer);
        clearTimeout(skillTooltipHideTimer);
    }
);

// 二段目から離れたとき
skillTooltip.addEventListener(
    "mouseleave",
    () =>
    {
        scheduleHideSkillTooltip();
        hideTooltip();
    }
);

// 親ツールチップをスクロールした場合
document.getElementById(
    "tooltip"
).addEventListener(
    "scroll",
    () =>
    {
        skillTooltip.style.display =
            "none";
    }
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

    state.npc = selectedNpc;

    console.log(
        "選択NPC:",
        selectedNpc
    );
    
// NPCに応じた進行度候補を更新
updateNpcPeriods(
    selectedNpc
);

// 現在の進行度選択値をstateに反映
state.npcPeriod =
    document.getElementById(
        "npcPeriodSelect"
    ).value || "";

updateCharacterCreation();
    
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
    state.npcPeriod =
    document
    .getElementById(
        "npcPeriodSelect"
    )
    .value;
    updateRaceFromNpcPeriod();

    updateCharacterCreation();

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
        const race =
    raceData.find(
        r =>
            r.種族名 ===
            npcVersions[0].種族
    );

if(race)
{
    state.race =
        race.id;
}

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
    const race =
    raceData.find(
        r =>
            r.種族名 ===
            selectedNpc.種族
    );

if(race)
{
    state.race =
        race.id;
}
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
        updateCurrentJob();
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
function previousJobChanged()
{
    updateCurrentJob();
    updateFixedEquipment();

}
function updateCurrentJob()
{
    const npcSelect =
        document.getElementById(
            "npcSelect"
        );

    const periodSelect =
        document.getElementById(
            "npcPeriodSelect"
        );

    const previousJobSelect =
        document.getElementById(
            "previousJobSelect"
        );

    const currentJobSelect =
        document.getElementById(
            "currentJobSelect"
        );

    currentJobSelect.innerHTML = "";

    if(
        npcSelect.value === ""
    )
    {
        currentJobSelect.disabled = true;
        return;
    }

    // ------------------
    // ユーザーメイク
    // ------------------

    if(
        npcSelect.value ===
        "ユーザーメイク"
    )
    {
        if(
            previousJobSelect.value === ""
        )
        {
            currentJobSelect.disabled =
                true;

            return;
        }

        currentJobSelect.disabled =
            false;

        currentJobSelect.add(
            new Option(
                "",
                ""
            )
        );

        const selectedPreviousJobId =
            Number(
                previousJobSelect.value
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
                let displayName =
                    job.職業名;

                let value =
                    job.id;

                if(
                    selectedPreviousJobId !== 0
                    &&
                    selectedPreviousJobId ===
                    job.id
                )
                {
                    const masterJob =
                        jobData.find(
                            x =>
                                x.id ===
                                job.id + 100
                        );

                    if(masterJob)
                    {
                        displayName =
                            masterJob.職業名;

                        value =
                            masterJob.id;
                    }
                }

                currentJobSelect.add(
                    new Option(
                        displayName,
                        value
                    )
                );
            }
        );

        return;
    }

    // ------------------
    // NPC
    // ------------------

    let currentNpc;

    const npcVersions =
        npcData.filter(
            npc =>
                npc.名前 ===
                npcSelect.value
        );

    if(
        npcVersions.length === 1
    )
    {
        currentNpc =
            npcVersions[0];
    }
    else
    {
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
        currentJobSelect.disabled =
            true;

        return;
    }

    // 転職不可

    if(
        currentNpc.現職 !==
        "転職可"
    )
    {
        currentJobSelect.disabled =
            true;

        currentJobSelect.add(
            new Option(
                currentNpc.現職,
                currentNpc.現職
            )
        );

        return;
    }

    // 転職可

    if(
        previousJobSelect.value === ""
    )
    {
        currentJobSelect.disabled =
            true;

        return;
    }

    if(
        previousJobSelect.value === "0"
    )
    {
        currentJobSelect.disabled =
            true;

        currentJobSelect.add(
            new Option(
                currentNpc.前職,
                currentNpc.前職
            )
        );

        return;
    }

    currentJobSelect.disabled =
        false;

    currentJobSelect.add(
        new Option(
            "",
            ""
        )
    );

    const npcBaseJobs =
        jobData.filter(
            job =>
                job.id >= 2001
                &&
                job.id <= 2014
        );

    npcBaseJobs.forEach(
        job =>
        {
            let displayName =
                job.職業名;

            let value =
                job.id;

            if(
                job.職業名 ===
                currentNpc.前職
            )
            {
                const masterJob =
                    jobData.find(
                        x =>
                            x.id ===
                            job.id + 100
                    );

                if(masterJob)
                {
                    displayName =
                        masterJob.職業名;

                    value =
                        masterJob.id;
                }
            }

            currentJobSelect.add(
                new Option(
                    displayName,
                    value
                )
            );
        }
    );
}
function updateCharacterCreation()
{
    const selectedNpc =
        document
        .getElementById(
            "npcSelect"
        )
        .value;

    updateRace(
        selectedNpc
    );

    updatePreviousJob(
        selectedNpc
    );

    updateCurrentJob();

    updateMaterial(
        selectedNpc
    );
// NPC変更後の魔造素材を反映
state.material =
    document.getElementById(
        "materialSelect"
    ).value || "";
    updatePersonality1(
        selectedNpc
    );
    updatePersonality2(
        selectedNpc
    );

    updateLevelLimit();

    updateStats();

    resetGolemMods();
    
    updateGolemArea();
    
    updateFixedEquipment();

    updatePartySettingsUI();
}
function updateMaterial(
    selectedNpc
)
{
    const select =
        document.getElementById(
            "materialSelect"
        );

    select.innerHTML = "";

    select.add(
        new Option(
            "",
            ""
        )
    );

    // NPCは不可

    if(
        selectedNpc !==
        "ユーザーメイク"
    )
    {
        select.disabled = true;

        return;
    }

    const raceSelect =
        document.getElementById(
            "raceSelect"
        );

    const raceName =
        raceSelect.options[
            raceSelect.selectedIndex
        ]?.text;

    if(
        raceName !==
        "魔造生物"
    )
    {
        select.disabled = true;

        return;
    }

    select.disabled = false;

    const materials =
        itemData.filter(
            item =>
                item.大分類 ===
                "魔造生物"
        );

    materials.forEach(
        item =>
        {
            select.add(
                new Option(
                    item.装備名,
                    item.id
                )
            );
        }
    );
}
function raceChanged()
{
    const selectedNpc =
        document
        .getElementById(
            "npcSelect"
        )
        .value;

console.log(
    "種族value",
    document.getElementById(
        "raceSelect"
    ).value
);

console.log(
    "種族text",
    document.getElementById(
        "raceSelect"
    )
    .options[
        document.getElementById(
            "raceSelect"
        ).selectedIndex
    ]?.text
);
    
    state.race =
    document
    .getElementById(
        "raceSelect"
    )
    .value;


    updateMaterial(
        selectedNpc
    );

    updatePersonality1(
        selectedNpc
    );

    updateLevelLimit();
    updateStats();
    if(
        Number(state.race) !== 1013
    )
    {
        resetGolemMods();
    }
    updateFixedEquipment();
}
// =======================================
// 個性1の選択肢更新
// =======================================
function updatePersonality1(selectedNpc)
{
    const select =
        document.getElementById(
            "personality1Select"
        );

    // 現在の選択値を退避
    const previousValue = select.value;

    // 選択肢を初期化
    select.innerHTML = "";
    select.add(
        new Option("", "")
    );

    // ===================================
    // NPCでは使用不可
    // ===================================
    if(selectedNpc !== "ユーザーメイク")
    {
        select.disabled = true;
        state.personality1 = "";
        return;
    }

    // ===================================
    // 魔造生物では使用不可
    // ===================================
    const raceSelect =
        document.getElementById(
            "raceSelect"
        );

    const raceText =
        raceSelect.options[
            raceSelect.selectedIndex
        ]?.text;

    if(raceText === "魔造生物")
    {
        select.disabled = true;
        state.personality1 = "";
        return;
    }

    // ===================================
    // 通常種族では選択可能
    // ===================================
    select.disabled = false;

    const personalities =
        itemData.filter(
            item =>
                item.大分類 === "個性1"
        );

    personalities.forEach(
        item =>
        {
            select.add(
                new Option(
                    item.装備名,
                    item.id
                )
            );
        }
    );

    // ===================================
    // 以前の選択値が有効なら復元
    // ===================================
    const exists =
        Array.from(select.options).some(
            option =>
                option.value === previousValue
        );

    if(exists)
    {
        select.value = previousValue;
    }

    // stateと選択欄を一致させる
    state.personality1 = select.value;
}
function updatePersonality2(
    selectedNpc
)
{
    const select =
        document.getElementById(
            "personality2Select"
        );

    select.innerHTML = "";

    select.add(
        new Option(
            "",
            ""
        )
    );

    // NPC不可

    if(
        selectedNpc !==
        "ユーザーメイク"
    )
    {
        select.disabled = true;

        return;
    }

    select.disabled = false;

    const personalities =
        itemData.filter(
            item =>
                item.大分類 ===
                "個性2"
        );

    personalities.forEach(
        item =>
        {
            select.add(
                new Option(
                    item.装備名,
                    item.id
                )
            );
        }
    );
}
function levelChanged()
{
    const input =
        document.getElementById(
            "levelInput"
        );

    let value =
        input.value;

    // 全角→半角

    value =
        value.replace(
            /[０-９]/g,
            s =>
                String.fromCharCode(
                    s.charCodeAt(0)
                    - 65248
                )
        );

    let level =
        parseInt(value);

    if(
        isNaN(level)
    )
    {
        level = 1;
    }

    if(
        level < 1
    )
    {
        level = 1;
    }

    if(
        level >
        state.maxLevel
    )
    {
        level =
            state.maxLevel;
    }

    state.level =
        level;

    input.value =
        level;

    updateEquipmentSlots();
updatePartySettingsUI();
}
function updateLevelLimit()
{
    let maxLevel = 1;

    // NPC優先

    if(
        state.npc !== ""
        &&
        state.npc !==
        "ユーザーメイク"
    )
    {
        const periodSelect =
            document.getElementById(
                "npcPeriodSelect"
            );

        let currentNpc;

        const npcVersions =
            npcData.filter(
                npc =>
                    npc.名前 ===
                    state.npc
            );

        if(
            npcVersions.length === 1
        )
        {
            currentNpc =
                npcVersions[0];
        }
        else
        {
            currentNpc =
                npcData.find(
                    npc =>
                        npc.id ===
                        Number(
                            periodSelect.value
                        )
                );
        }

        if(currentNpc)
        {
            maxLevel =
                currentNpc.上限レベル;
        }
    }

    // ユーザーメイク

    else if(
        state.race !== ""
    )
    {
        const race =
            raceData.find(
                r =>
                    String(r.id)
                    ===
                    String(
                        state.race
                    )
            );

        if(race)
        {
            maxLevel =
                race.上限レベル;
        }
    }

    state.maxLevel =
        maxLevel;

    document.getElementById(
        "maxLevelLabel"
    ).textContent =
        `上限：${maxLevel}`;

    state.level = maxLevel;

    document.getElementById(
        "levelInput"
    ).value =
    maxLevel;

    levelChanged();
}
function updateStats()
{
    const raceId =
        Number(
            state.race
        );
    console.log(
    "state.race",
    state.race
    );

    if(
        !raceId
    )
    {
        return;
    }

    const race =
        raceData.find(
            r =>
                r.id === raceId
        );

    if(
        !race
    )
    {
        return;
    }

    buildStatSelect(
        "strengthSelect",
        race.力
    );

    buildStatSelect(
        "intelligenceSelect",
        race.知恵
    );

    buildStatSelect(
        "spiritSelect",
        race.精神
    );

    buildStatSelect(
        "vitalitySelect",
        race.体力
    );

    buildStatSelect(
        "agilitySelect",
        race.敏捷
    );

    buildStatSelect(
        "luckSelect",
        race.運
    );
    statChanged();

}
function buildStatSelect(
    selectId,
    baseValue
)
{
    const select =
        document.getElementById(
            selectId
        );

    select.innerHTML = "";

    select.disabled = false;

    for(
        let value = baseValue;
        value <= baseValue + 10;
        value++
    )
    {
        select.add(
            new Option(
                value,
                value
            )
        );
    }

    select.value =
        baseValue + 10;
}
function statChanged()
{
    state.strength =
        Number(
            document.getElementById(
                "strengthSelect"
            ).value
        );

    state.intelligence =
        Number(
            document.getElementById(
                "intelligenceSelect"
            ).value
        );

    state.spirit =
        Number(
            document.getElementById(
                "spiritSelect"
            ).value
        );

    state.vitality =
        Number(
            document.getElementById(
                "vitalitySelect"
            ).value
        );

    state.agility =
        Number(
            document.getElementById(
                "agilitySelect"
            ).value
        );

    state.luck =
        Number(
            document.getElementById(
                "luckSelect"
            ).value
        );

    console.log(state);
}
function getPrerequisites(
    modId
)
{
    const result = [];

    let current =
        golemModData.find(
            mod =>
                mod.id === modId
        );

    while(
        current &&
        current.前提改造
    )
    {
        result.unshift(
            current.前提改造
        );

        current =
            golemModData.find(
                mod =>
                    mod.id ===
                    current.前提改造
            );
    }

    return result;
}
function enableModification(
    modId
)
{
    const required =
        getPrerequisites(
            modId
        );

    const allMods =
        [
            ...required,
            modId
        ];

    allMods.forEach(
        id =>
        {
            if(
                !state.golemMods.includes(
                    id
                )
            )
            {
                state.golemMods.push(
                    id
                );
            }
        }
    );

    console.log(
        "取得済み改造",
        state.golemMods
    );
}
function disableModification(
    modId
)
{
    const removeList =
        getDependentMods(
            modId
        );

    removeList.push(
        modId
    );

    state.golemMods =
        state.golemMods.filter(
            id =>
                !removeList.includes(
                    id
                )
        );

    console.log(
        "取得済み改造",
        state.golemMods
    );
}
function getDependentMods(
    modId
)
{
    const result = [];

    golemModData.forEach(
        mod =>
        {
            let current =
                mod;

            while(
                current &&
                current.前提改造
            )
            {
                if(
                    current.前提改造 ===
                    modId
                )
                {
                    result.push(
                        mod.id
                    );

                    break;
                }

                current =
                    golemModData.find(
                        x =>
                            x.id ===
                            current.前提改造
                    );
            }
        }
    );

    return result;
}
function getGolemModGroups()
{
    const groups = {};

    golemModData.forEach(
        mod =>
        {
            const group =
                mod.小分類;

            if(
                !groups[group]
            )
            {
                groups[group] = [];
            }

            groups[group].push(
                mod
            );
        }
    );

    return groups;
}
function buildModificationTree()
{
    const map = {};

    golemModData.forEach(
        mod =>
        {
            map[mod.id] = {

                ...mod,

                children: []

            };
        }
    );

    const roots = [];

    golemModData.forEach(
        mod =>
        {
            if(
                mod.前提改造
            )
            {
                map[
                    mod.前提改造
                ].children.push(
                    map[mod.id]
                );
            }
            else
            {
                roots.push(
                    map[mod.id]
                );
            }
        }
    );

    return roots;
}
function printTree(
    nodes,
    depth = 0
)
{
    nodes.forEach(
        node =>
        {
            console.log(
                " ".repeat(
                    depth * 2
                )
                +
                node.名称
            );

            printTree(
                node.children,
                depth + 1
            );
        }
    );
}
function updateGolemArea()
{
    const container =
        document.getElementById(
            "golemContainer"
        );
    const resetButton =
        document.getElementById(
            "resetGolemButton"
        );
    const area =
        document.getElementById(
            "golemArea"
        );

    area.innerHTML = "";

    if(
        state.npc !==
        "ユーザーメイク"
    )
    {
        container.style.display =
            "none";

        resetButton.style.display =
            "none";

        return;
    }

    const materialSelect =
        document.getElementById(
            "materialSelect"
        );

    const materialId =
        Number(
            materialSelect.value
        );

    const validMaterials = [
        250001,
        250002,
        250020,
        250038
    ];

    if(
        !validMaterials.includes(
            materialId
        )
    )
    {
        container.style.display =
            "none";

        resetButton.style.display =
            "none";

        return;
    }

    container.style.display =
    "block";

    resetButton.style.display =
    "inline-block";
    
// =======================================
// 現在装備枠数
// =======================================

const slotInfo =
    document.createElement("div");

slotInfo.className =
    "equipment-slot-info";

const slotLabel =
    document.createElement("span");

slotLabel.textContent =
    "現在装備枠：";

const slotValue =
    document.createElement("span");

slotValue.id =
    "equipmentSlotDisplay";

slotInfo.appendChild(
    slotLabel
);

slotInfo.appendChild(
    slotValue
);

area.appendChild(
    slotInfo
);

// 現在の装備枠数を反映
updateEquipmentSlotDisplay();
    
const tree =
    buildModificationTree();

tree.forEach(
    root =>
    {
        renderGolemGroup(
            root.小分類,
            root,
            area
        );
    }
);
}
function renderTree(
    nodes,
    parent,
    depth = 0
)
{
    nodes.forEach(
        node =>
        {
            const row =
                document.createElement(
                    "div"
                );

            row.style.marginLeft =
                `${depth * 20}px`;

            row.style.marginTop =
                "3px";

            row.style.marginBottom =
                "3px";

const button =
    document.createElement(
        "button"
    );
const isEnabled =
    state.golemMods.includes(
        node.id
    );
button.textContent =
    node.名称;
attachGolemTooltip(button, node);
// =======================================
// ゴーレム改造のスマホ対応
// =======================================

addTouchPreview(
    button,
    {
        type: "golem",
        id: node.id,
        name: node.名称
    }
);
if(isEnabled)
{
    button.className =
        "golem-active";
}
else
{
    button.className =
        "golem-inactive";
}
button.addEventListener(
    "click",
    () =>
    {
        toggleModification(
            node.id,
            !isEnabled
        );
    }
);


            row.appendChild(
                button
            );

            const slotLabel =
    document.createElement(
        "span"
    );

slotLabel.textContent =
    ` [${node.装備枠 ?? 0}]`;

slotLabel.style.marginLeft =
    "6px";

row.appendChild(
    slotLabel
);


            parent.appendChild(
                row
            );

            if(
                node.children.length > 0
            )
            {
                renderTree(
                    node.children,
                    parent,
                    depth + 1
                );
            }
        }
    );
}
function materialChanged()
{
    const previousMaterial =
        state.material;

    const currentMaterial =
        Number(
            document.getElementById(
                "materialSelect"
            ).value
        );

state.material =
    document.getElementById(
        "materialSelect"
    ).value || "";

    const wasGolem =
        GOLEM_MATERIAL_IDS.includes(
            Number(previousMaterial)
        );

    const isGolem =
        GOLEM_MATERIAL_IDS.includes(
            currentMaterial
        );

    if(
        wasGolem !== isGolem
    )
    {
        resetGolemMods();
    }

    updateGolemArea();

    updateFixedEquipment();
}
function toggleModification(
    modId,
    enabled
)
{
    if(enabled)
    {
        enableModification(
            modId
        );
    }
    else
    {
        disableModification(
            modId
        );
    }

    updateGolemArea();
    updateFixedEquipment();
}
function toggleGolemGroup(
    groupName
)
{
    state.collapsedGolemGroups[
        groupName
    ] =
    !state.collapsedGolemGroups[
        groupName
    ];

    updateGolemArea();
}

function renderGolemGroup(
    groupName,
    root,
    parent
)
{
    // 小分類の見出しボタン
    const header =
        document.createElement(
            "button"
        );

    header.type = "button";

    // 折り畳み状態
    const collapsed =
        state.collapsedGolemGroups[
            groupName
        ] ?? true;

    header.textContent =
        (collapsed ? "▶ " : "▼ ")
        + groupName;

    header.className =
        "golem-group-header";

    // 見出しクリック時
    header.addEventListener(
        "click",
        () =>
        {
            toggleGolemGroup(
                groupName
            );
        }
    );

    // 見出しを表示
    const groupContainer =
        document.createElement(
            "div"
        );

    groupContainer.className =
        "golem-group";

    groupContainer.appendChild(
        header
    );

    parent.appendChild(
        groupContainer
    );

    // 閉じている場合は終了
    if(collapsed)
    {
        return;
    }

    // 開いている場合はツリーを表示
    const content =
        document.createElement(
            "div"
        );

    content.className =
        "golem-group-content";

    groupContainer.appendChild(
        content
    );

    renderTree(
        [root],
        content,
        0
    );
}
// =======================================
// キャラクターデータから固有装備を生成
// =======================================

function calculateFixedEquipmentFromData(data)
{
    if(!data)
    {
        return [];
    }

    const items = [];

    // ===================================
    // 種族
    // ===================================

    const race =
        raceData.find(
            r =>
                String(r.id) ===
                String(data.race)
        );

    if(race)
    {
        items.push({
            type: "race",
            id: race.id,
            name: race.種族名
        });
    }

    // ===================================
    // 現職
    // ===================================

const currentJob =
    jobData.find(
        j =>
            String(j.id) ===
                String(data.currentJob) ||
            j.職業名 === data.currentJob
    );
    
    if(currentJob)
    {
        items.push({
            type: "currentJob",
            id: currentJob.id,
            name: currentJob.職業名
        });
    }

    // ===================================
    // 前職
    // ===================================

    if(
        data.previousJob === "" ||
        data.previousJob == null ||
        String(data.previousJob) === "0" ||
        data.previousJob === "未転職"
    )
    {
        items.push({
            type: "untransferred",
            id: null,
            name: "未転職"
        });
    }
    else
    {
const previousJob =
    jobData.find(
        j =>
            String(j.id) ===
                String(data.previousJob) ||
            j.職業名 === data.previousJob
    );
        
        if(previousJob)
        {
            items.push({
                type: "previousJob",
                id: previousJob.id,
                name: previousJob.職業名
            });
        }
    }

    // ===================================
    // 個性1・個性2
    // ===================================

    [
        ["personality1", "personality1"],
        ["personality2", "personality2"]
    ].forEach(
        ([key, group]) =>
        {
            const item =
                itemData.find(
                    x =>
                        String(x.id) ===
                        String(data[key])
                );

            if(item)
            {
                items.push({
                    type: "item",
                    group,
                    id: item.id,
                    name: item.装備名
                });
            }
        }
    );

    // ===================================
    // NPC固有装備
    // ===================================

    if(
        data.npc &&
        data.npc !== "ユーザーメイク"
    )
    {
        const versions =
            npcData.filter(
                npc =>
                    npc.名前 === data.npc
            );

        const currentNpc =
            versions.length === 1
                ? versions[0]
                : versions.find(
                    npc =>
                        String(npc.id) ===
                        String(data.npcPeriod)
                );

        (currentNpc?.固有装備 ?? []).forEach(
            id =>
            {
                const item =
                    itemData.find(
                        x =>
                            String(x.id) ===
                            String(id)
                    );

                if(item)
                {
                    items.push({
                        type: "item",
                        group: "npcEquipment",
                        id: item.id,
                        name: item.装備名
                    });
                }
            }
        );
    }

    // ===================================
    // 魔造素材
    // ===================================

    const material =
        itemData.find(
            x =>
                String(x.id) ===
                String(data.material)
        );

    if(material)
    {
        items.push({
            type: "item",
            group: "material",
            id: material.id,
            name: material.装備名
        });
    }

    // ===================================
    // ゴーレム改造
    // ===================================

    (data.golemMods ?? []).forEach(
        id =>
        {
            const mod =
                golemModData.find(
                    x =>
                        String(x.id) ===
                        String(id)
                );

            if(mod)
            {
                items.push({
                    type: "golem",
                    group: "golem",
                    id: mod.id,
                    name: mod.名称
                });
            }
        }
    );

    return items;
}
function updateFixedEquipment()
{
    const area =
        document.getElementById(
            "fixedEquipmentArea"
        );

    area.innerHTML = "";

    const items = [];

    //
    // 種族
    //

    const raceSelect =
        document.getElementById(
            "raceSelect"
        );

    const raceText =
        raceSelect.options[
            raceSelect.selectedIndex
        ]?.text;

if(raceText)
{
    const race =
        raceData.find(
            r => r.種族名 === raceText
        );

    if(race)
    {
        items.push({
            type: "race",
            id: race.id,
            name: race.種族名
        });
    }
}

    //
    // 現職
    //

    const currentJobSelect =
        document.getElementById(
            "currentJobSelect"
        );

    const currentJobText =
        currentJobSelect.options[
            currentJobSelect.selectedIndex
        ]?.text;

if(currentJobText)
{
    const job =
        getSelectedJob(
            "currentJobSelect"
        );

    if(job)
    {
        items.push({
            type: "currentJob",
            id: job.id,
            name: currentJobText
        });
    }
}

    //
    // 前職
    //

    const previousJobSelect =
        document.getElementById(
            "previousJobSelect"
        );

    const previousJobText =
        previousJobSelect.options[
            previousJobSelect.selectedIndex
        ]?.text;

if(previousJobText)
{
    if(previousJobText === "未転職")
    {
        items.push({
            type: "untransferred",
            id: null,
            name: "未転職"
        });
    }
    else
    {
        const job =
            getSelectedJob(
                "previousJobSelect"
            );

        if(job)
        {
            items.push({
                type: "previousJob",
                id: job.id,
                name: previousJobText
            });
        }
    }
}


    //
    // 個性1
    //

    const personality1Select =
        document.getElementById(
            "personality1Select"
        );

    const personality1Text =
        personality1Select.options[
            personality1Select.selectedIndex
        ]?.text;

if(personality1Text)
{
    const item =
        itemData.find(
            x =>
                x.id === Number(
                    personality1Select.value
                )
        );

    if(item)
    {
        items.push({
            type: "item",
            group: "personality1",
            id: item.id,
            name: item.装備名
        });
    }
}

    //
    // 個性2
    //

    const personality2Select =
        document.getElementById(
            "personality2Select"
        );

    const personality2Text =
        personality2Select.options[
            personality2Select.selectedIndex
        ]?.text;

if(personality2Text)
{
    const item =
        itemData.find(
            x =>
                x.id === Number(
                    personality2Select.value
                )
        );

    if(item)
    {
        items.push({
            type: "item",
            group: "personality2",
            id: item.id,
            name: item.装備名
        });
    }
}
        //
    // NPC固有装備
    //

    if(
        state.npc !== ""
        &&
        state.npc !== "ユーザーメイク"
    )
    {
        let currentNpc;

        const npcVersions =
            npcData.filter(
                npc =>
                    npc.名前 ===
                    state.npc
            );

        if(
            npcVersions.length === 1
        )
        {
            currentNpc =
                npcVersions[0];
        }
        else
        {
            currentNpc =
                npcData.find(
                    npc =>
                        npc.id ===
                        Number(
                            state.npcPeriod
                        )
                );
        }

        if(
            currentNpc &&
            currentNpc.固有装備
        )
        {
            currentNpc.固有装備.forEach(
                id =>
                {
                    const item =
                        itemData.find(
                            x =>
                                x.id === id
                        );

if(item)
{
    items.push({
        type: "item",
        group: "npcEquipment",
        id: item.id,
        name: item.装備名
    });
}
                }
            );
        }
    }
        //
    // 魔造素材
    //

    const materialSelect =
        document.getElementById(
            "materialSelect"
        );

    const materialText =
        materialSelect.options[
            materialSelect.selectedIndex
        ]?.text;

if(materialText)
{
    const item =
        itemData.find(
            x =>
                x.id === Number(
                    materialSelect.value
                )
        );

    if(item)
    {
        items.push({
            type: "item",
            group: "material",
            id: item.id,
            name: item.装備名
        });
    }
}
    
    //
    // ゴーレム改造
    //

    state.golemMods.forEach(
        id =>
        {
            const mod =
                golemModData.find(
                    x =>
                        x.id === id
                );

if(mod)
{
    items.push({
        type: "golem",
        group: "golem",
        id: mod.id,
        name: mod.名称
    });
}
        }
    );

    state.fixedEquipment =
        items;

// =======================================
// 魔造素材の変更確認
// =======================================

const materialItem =
    items.find(
        item => item.group === "material"
    );

const currentMaterialId =
    materialItem?.id ?? null;

if(
    String(state.materialEquipment.materialId) !==
    String(currentMaterialId)
)
{
    // 魔造素材が変更された場合のみ初期化
    state.materialEquipment = {
        materialId: currentMaterialId,
        superRareId: null,
        title: "(無称号)",
        gemId: null
    };
}

// 魔造素材の計算完了後にスキルと装備枠を更新
updateMaterialCalculated();
updateEquipmentSlots();

// =======================================
// 固有装備一覧の表示
// =======================================
const displayedGroups = new Set();

items.forEach(
    item =>
    {
        // -----------------------
        // NPC固有装備の見出し
        // -----------------------

        if(
            item.group === "npcEquipment" &&
            !displayedGroups.has("npcEquipment")
        )
        {
            const heading =
                document.createElement("h4");

            heading.textContent =
                "NPC固有装備";

            heading.className =
                "fixed-equipment-heading";

            area.appendChild(heading);

            displayedGroups.add(
                "npcEquipment"
            );
        }

        // -----------------------
        // ゴーレム改造の見出し
        // -----------------------

        if(
            item.group === "golem" &&
            !displayedGroups.has("golem")
        )
        {
            const heading =
                document.createElement("h4");

            heading.textContent =
                "ゴーレム改造";

            heading.className =
                "fixed-equipment-heading";

            area.appendChild(heading);

            displayedGroups.add(
                "golem"
            );
        }

        // -----------------------
        // 1行分の領域
        // -----------------------

        const row =
            document.createElement("div");

        row.className =
            "fixed-equipment-row";

        // -----------------------
        // 装備名
        // -----------------------

        const label =
            document.createElement("span");

        label.className =
            "fixed-equipment-name";

        label.textContent =
            getFixedEquipmentDisplayName(item);

        // -----------------------
        // インデント
        // -----------------------

        if(
            item.type === "previousJob" ||
            item.type === "untransferred"
        )
        {
            row.classList.add(
                "fixed-equipment-indent"
            );
        }

        if(
            item.group === "npcEquipment" ||
            item.group === "golem"
        )
        {
            row.classList.add(
                "fixed-equipment-indent"
            );
        }

// =======================================
// 固有装備一覧のツールチップ
// =======================================

if(
    item.type !== "untransferred" &&
    item.group !== "material"
)
{
    label.classList.add(
        "fixed-equipment-hover"
    );

    // PC：マウスホバー
    label.addEventListener(
        "mouseenter",
        event =>
        {
            showTooltip(
                item,
                event.clientX,
                event.clientY,
                event.currentTarget
            );
        }
    );

    label.addEventListener(
        "mouseleave",
        hideTooltip
    );

    // スマホ：タップで詳細表示
    label.addEventListener(
        "click",
        event =>
        {
            const isTouch =
                event.pointerType === "touch" ||
                window.matchMedia(
                    "(hover: none) and (pointer: coarse)"
                ).matches;

            if(!isTouch)
            {
                return;
            }

            showTooltip(
                item,
                event.clientX,
                event.clientY,
                event.currentTarget
            );
        }
    );
}

        // -----------------------
        // 画面へ追加
        // -----------------------

row.appendChild(label);

// =======================================
// 魔造素材だけ追加設定を表示
// =======================================

if(item.group === "material")
{
    const settings =
        state.materialEquipment;

    // 装備名を表示
    label.textContent = item.name;

    // -----------------------
    // ☆マーク
    // -----------------------

    const star =
        document.createElement("span");

    star.textContent = "☆";

    row.insertBefore(star, label);

    // -----------------------
    // 超レア称号
    // -----------------------

    const superRare =
        superRareData.find(
            x =>
                String(x.id) ===
                String(settings.superRareId)
        );

    const superRareButton =
        document.createElement("button");

    superRareButton.type = "button";
    superRareButton.className =
        "fixed-material-super-rare";

    superRareButton.textContent =
        superRare?.超レア ?? "(超レアなし)";
superRareButton.classList.toggle(
    "equipment-unselected",
    !superRare
);
// 超レア検索画面を開く
superRareButton.addEventListener(
    "click",
    event =>
    {
        event.stopPropagation();

        openSuperRareSearch(
            -1,
            event.currentTarget,
            "material"
        );
    }
);
    row.insertBefore(
        superRareButton,
        label
    );

    // -----------------------
    // 通常称号
    // -----------------------

    const titleSelect =
        document.createElement("select");

    titleSelect.className =
        "fixed-material-title";
// =======================================
// 魔造素材：Enterで通常称号検索
// =======================================

titleSelect.addEventListener(
    "keydown",
    event =>
    {
        if(
            !shouldAutoFocusSearch() ||
            event.key !== "Enter" ||
            event.isComposing ||
            event.keyCode === 229
        )
        {
            return;
        }

        event.preventDefault();

        openNormalTitleSearch(
            -1,
            titleSelect,
            "material"
        );
    }
);
    NORMAL_EQUIPMENT_TITLES.forEach(
        title =>
        {
            titleSelect.add(
                new Option(title, title)
            );
        }
    );

    titleSelect.value =
        settings.title;

titleSelect.classList.toggle(
    "equipment-unselected",
    titleSelect.value === "(無称号)"
);
titleSelect.addEventListener(
    "change",
    event =>
    {
        settings.title = event.target.value;

        // 無称号のときだけ薄い文字色
        titleSelect.classList.toggle(
            "equipment-unselected",
            event.target.value === "(無称号)"
        );
        updateMaterialCalculated();
        updateFixedEquipment();
focusMaterialEquipmentControl(
    ".fixed-material-title"
);

        
    }
);
    row.insertBefore(
        titleSelect,
        label
    );

    // -----------------------
    // 宝石改造
    // -----------------------

    const gem =
        itemData.find(
            x =>
                x.大分類 === "宝石" &&
                String(x.id) ===
                String(settings.gemId)
        );

    const gemButton =
        document.createElement("button");

    gemButton.type = "button";
    gemButton.className =
        "fixed-material-gem";

    gemButton.textContent =
        gem
            ? `[${gem.装備名}]`
            : "(宝石改造なし)";
gemButton.classList.toggle(
    "equipment-unselected",
    !gem
);
// 宝石検索画面を開く
gemButton.addEventListener(
    "click",
    event =>
    {
        event.stopPropagation();

        openGemSearch(
            -1,
            event.currentTarget,
            "material"
        );
    }
);
    row.appendChild(gemButton);

    // -----------------------
    // インフォメーション
    // -----------------------

    const infoButton =
        document.createElement("button");

    infoButton.type = "button";
    infoButton.className =
        "fixed-material-info";

    infoButton.textContent = "ⓘ";

    infoButton.setAttribute(
        "aria-label",
        "魔造素材の能力値詳細"
    );

infoButton.addEventListener(
    "click",
    event =>
    {
        event.stopPropagation();

        // 魔造素材の基本能力値を再計算
        updateMaterialCalculated();

        // 装備倍率・アイテムステータス倍率を反映
        if(state.materialCalculated)
        {
            calculateCorrectedBattleStats(
                state.materialCalculated,
                1
            );
        }

        // 補正後の情報を表示
        openEquipmentDetail(
            -1,
            event.currentTarget,
            state.materialCalculated,
            "☆"
        );
    }
);
    
    row.appendChild(infoButton);
}

area.appendChild(row);
    }
);
}
function currentJobChanged()
{
    updateFixedEquipment();
}
function personality1Changed()
{
    updateFixedEquipment();
}
function personality2Changed()
{
    updateFixedEquipment();
}
function resetGolemButtonClicked()
{
    const result =
        confirm(
            "ゴーレム改造をリセットしますか？"
        );

    if(!result)
    {
        return;
    }

    resetGolemMods();

    updateGolemArea();

    updateFixedEquipment();
}
function closeEquipmentPopup()
{
    document
    .getElementById(
        "equipmentPopup"
    )
    .style.display =
    "none";
}
function openEquipmentPopup(
    name
)
{
    const content =
        document
        .getElementById(
            "equipmentPopupContent"
        );

    content.innerHTML =
        `<h3>${name}</h3>`;

    document
    .getElementById(
        "equipmentPopup"
    )
    .style.display =
        "block";
}
function showTooltip(item, x, y, anchor = null)
{
    const tooltip =
        document.getElementById(
            "tooltip"
        );

    tooltip.innerHTML = "";

    // -----------------------
    // 種族
    // -----------------------

    if(item.type === "race")
    {
        const race =
            raceData.find(
                r => r.id === item.id
            );

        if(race)
        {
            buildRaceTooltip(
                race,
                tooltip
            );
        }
    }

    // -----------------------
    // 前職
    // -----------------------

    else if(item.type === "previousJob")
    {
        const job =
            jobData.find(
                j => j.id === item.id
            );

        if(job)
        {
            buildJobTooltip(
                job,
                "previous",
                tooltip
            );
        }
    }

    // -----------------------
    // 現職
    // -----------------------

    else if(item.type === "currentJob")
    {
        const job =
            jobData.find(
                j => j.id === item.id
            );

        if(job)
        {
            buildJobTooltip(
                job,
                "current",
                tooltip
            );
        }
    }

    // -----------------------
    // 装備
    // -----------------------

else if(item.type === "item")
{
    const equipment =
        itemData.find(
            x =>
                String(x.id) ===
                String(item.id)
        );

    if(equipment)
    {
        // 固有装備として表示されている場合
        const fixedCalculated =
            item.group
                ? state.fixedEquipmentCalculated?.[
                    getFixedEquipmentKey(item)
                  ] ?? null
                : null;

        buildItemTooltip(
            equipment,
            tooltip,
            item.gemModification === true,
            fixedCalculated
        );
    }
}

// -----------------------
// 超レア称号
// -----------------------

else if(item.type === "superRare")
{
    const superRare =
        superRareData.find(
            x =>
                String(x.id) ===
                String(item.id)
        );

    if(superRare)
    {
        buildSuperRareTooltip(
            superRare,
            tooltip
        );
    }
}
    // -----------------------
    // ゴーレム改造
    // -----------------------

else if(item.type === "golem")
{
    const modification =
        golemModData.find(
            x =>
                String(x.id) ===
                String(item.id)
        );

    if(modification)
    {
        const fixedCalculated =
            state.fixedEquipmentCalculated?.[
                getFixedEquipmentKey({
                    type: "golem",
                    group: "golem",
                    id: item.id
                })
            ] ?? null;

        buildItemTooltip(
            modification,
            tooltip,
            false,
            fixedCalculated
        );
    }
}


    // -----------------------
    // 表示対象が見つからない場合
    // -----------------------

    if(tooltip.childElementCount === 0)
    {
        const title =
            document.createElement("h3");

        title.textContent =
            item.name;

        tooltip.appendChild(title);
    }

    // -----------------------
    // 表示位置
    // -----------------------

// 非表示タイマーを解除
clearTimeout(tooltipHideTimer);
clearTimeout(skillTooltipHideTimer);

// 古いスキル詳細を閉じる
document.getElementById(
    "skillTooltip"
).style.display = "none";

// 先に表示してサイズを取得
tooltip.style.left = "0px";
tooltip.style.top = "0px";
tooltip.style.display = "block";

// 表示位置の計算
if(anchor)
{
    positionTooltip(
        tooltip,
        anchor
    );
}
else
{
    // 従来のカーソル基準
    const rect =
        tooltip.getBoundingClientRect();

    const margin = 8;

    const left = Math.max(
        margin,
        Math.min(
            x + 10,
            window.innerWidth -
            rect.width -
            margin
        )
    );

    const top = Math.max(
        margin,
        Math.min(
            y + 10,
            window.innerHeight -
            rect.height -
            margin
        )
    );

    tooltip.style.left =
        `${left}px`;

    tooltip.style.top =
        `${top}px`;
}
// =======================================
// スマホ用の表示位置補正
// =======================================

const isTouchDevice =
    window.matchMedia(
        "(hover: none) and (pointer: coarse)"
    ).matches;

// =======================================
// スマホ用ツールチップ位置調整
// =======================================

if(
    isTouchDevice &&
    anchor
)
{
    positionMobileTooltip(
        tooltip,
        anchor
    );
}
tooltipVisible = true;
}
// =======================================
// スマホ用ツールチップ位置調整
// =======================================

function positionMobileTooltip(
    tooltip,
    anchor
)
{
    if(!anchor)
    {
        return;
    }

    const anchorRect =
        anchor.getBoundingClientRect();

    const margin = 8;

    // スマホ画面内に収まるサイズ
    tooltip.style.position = "fixed";

    tooltip.style.maxWidth =
        "calc(100vw - 16px)";

    tooltip.style.maxHeight =
        "45vh";

    tooltip.style.overflowY =
        "auto";

    const rect =
        tooltip.getBoundingClientRect();

    // -----------------------
    // 横位置
    // -----------------------

    // タップした候補の位置を基準にする
    let left =
        anchorRect.left;

    left = Math.max(
        margin,
        Math.min(
            left,
            window.innerWidth -
            rect.width -
            margin
        )
    );

    // -----------------------
    // 縦位置
    // -----------------------

    const spaceBelow =
        window.innerHeight -
        anchorRect.bottom -
        margin;

    const spaceAbove =
        anchorRect.top -
        margin;

    let top;

    if(spaceBelow >= rect.height + 4)
    {
        // 候補の下側
        top = anchorRect.bottom + 4;
    }
    else if(spaceAbove >= rect.height + 4)
    {
        // 候補の上側
        top =
            anchorRect.top -
            rect.height -
            4;
    }
    else if(spaceBelow >= spaceAbove)
    {
        top = anchorRect.bottom + 4;
    }
    else
    {
        top =
            anchorRect.top -
            rect.height -
            4;
    }

    // 画面外へのはみ出し防止
    top = Math.max(
        margin,
        Math.min(
            top,
            window.innerHeight -
            rect.height -
            margin
        )
    );

    tooltip.style.left =
        `${left}px`;

    tooltip.style.top =
        `${top}px`;
}
function hideTooltip()
{
// 逆引き取得元のクリック固定中は閉じない
if(sourceTooltipPinned)
{
    return;
}
    clearTimeout(tooltipHideTimer);

tooltipHideTimer = setTimeout(
    () =>
    {
        // タイマー実行時にも固定状態を確認
        if(sourceTooltipPinned)
        {
            return;
        }

        const tooltip =
            document.getElementById(
                    "tooltip"
                );

            const skillTooltip =
                document.getElementById(
                    "skillTooltip"
                );

            // どちらかにカーソルがあれば維持
            if(
                tooltip.matches(":hover") ||
                skillTooltip.matches(":hover")
            )
            {
                return;
            }

            tooltip.style.display = "none";

            skillTooltip.style.display = "none";

            tooltipVisible = false;
        },
        180
    );
}
// =======================================
// ツールチップ内のスキル表示
// クリック・タップで詳細を開閉
// =======================================

function createTooltipSkill(
    skillName,
    description
)
{
    const wrapper =
        document.createElement("div");

    wrapper.className =
        "tooltip-skill-wrapper";

    const skill =
        document.createElement("span");

    skill.className =
        "tooltip-skill";

    skill.textContent =
        skillName;

    skill.tabIndex = 0;

    // ===================================
    // 詳細の開閉
    // ===================================

    function toggleDetail()
    {
        const tooltip =
            document.getElementById(
                "skillTooltip"
            );

        const isSame =
            tooltip.style.display !== "none" &&
            tooltip.dataset.sourceSkill ===
                skillName;

        if(isSame)
        {
            tooltip.style.display = "none";
            delete tooltip.dataset.sourceSkill;
            return;
        }

        showSkillTooltip(
            description,
            wrapper
        );

        tooltip.dataset.sourceSkill =
            skillName;
    }

    // ===================================
    // クリック・タップ
    // ===================================

    wrapper.addEventListener(
        "click",
        event =>
        {
            event.stopPropagation();
            toggleDetail();
        }
    );

    // ===================================
    // キーボード操作
    // ===================================

    skill.addEventListener(
        "keydown",
        event =>
        {
            if(
                event.key !== "Enter" &&
                event.key !== " "
            )
            {
                return;
            }

            event.preventDefault();
            event.stopPropagation();

            toggleDetail();
        }
    );

    wrapper.appendChild(skill);

    return wrapper;
}
function getSkillById(skillId)
{
    return skillData.find(
        skill =>
            Number(skill.id) ===
            Number(skillId)
    );
}
// =======================================
// スキル逆引き索引
// =======================================

let skillReverseIndex = null;


// =======================================
// NPC固有装備の逆引き索引
// =======================================

function buildNpcEquipmentIndex()
{
    const index = new Map();

    npcData.forEach(npc =>
    {
        const equipmentIds =
            npc.固有装備 ?? [];

        if(!Array.isArray(equipmentIds))
        {
            return;
        }

        equipmentIds.forEach(id =>
        {
            const key = String(id);

            if(!index.has(key))
            {
                index.set(key, new Set());
            }

            index.get(key).add(npc.名前);
        });
    });

    return index;
}


// =======================================
// スキル取得元の索引を生成
// =======================================

function buildSkillReverseIndex()
{
    const index = new Map();

    const npcEquipmentIndex =
        buildNpcEquipmentIndex();

    // -----------------------------------
    // スキルIDと取得元を登録
    // -----------------------------------

    function register(
        skillIds,
        category,
        name,
        data = {}
    )
    {
        const ids =
            Array.isArray(skillIds)
                ? skillIds
                : [skillIds];

        ids.forEach(id =>
        {
            const skillId = Number(id);

            if(
                !Number.isInteger(skillId) ||
                skillId <= 0
            )
            {
                return;
            }

            if(!index.has(skillId))
            {
                index.set(skillId, []);
            }

            index.get(skillId).push({
                category,
                name,
                ...data
            });
        });
    }

    // ===================================
    // 装備.json
    // ===================================

    itemData.forEach(item =>
    {
        const category = item.大分類;

        if(category === "魔造生物")
        {
            register(
                item.スキル,
                "魔造",
                item.装備名,
                { itemId: item.id }
            );
        }
        else if(category === "個性1")
        {
            register(
                item.スキル,
                "個性1",
                item.装備名,
                { itemId: item.id }
            );
        }
        else if(category === "個性2")
        {
            register(
                item.スキル,
                "個性2",
                item.装備名,
                { itemId: item.id }
            );
        }
        else
        {
            const conditions =
                Array.isArray(item.装備条件)
                    ? item.装備条件
                    : [];

            const forbidden =
                conditions.includes("装備不可") ||
                conditions.includes("絶対装備不可");

            if(!forbidden)
            {
                register(
                    item.スキル,
                    "装備",
                    item.装備名,
                    { itemId: item.id }
                );
            }
        }

        // NPC固有装備としての取得元
        const npcNames =
            npcEquipmentIndex.get(
                String(item.id)
            );

        if(npcNames)
        {
            npcNames.forEach(name =>
            {
                register(
                    item.スキル,
                    "NPC",
                    name,
                    { itemId: item.id }
                );
            });
        }
    });

    // ===================================
    // 超レア.json
    // ===================================

    superRareData.forEach(item =>
    {
        register(
            item.スキル,
            "超レア",
            item.超レア,
            { id: item.id }
        );
    });

    // ===================================
    // 種族.json
    // ===================================

    raceData.forEach(item =>
    {
        register(
            item.スキル,
            "種族",
            item.種族名,
            { id: item.id }
        );
    });

    // ===================================
    // ゴーレム改造.json
    // ===================================

    golemModData.forEach(item =>
    {
        register(
            item.スキル,
            "ゴーレム改造",
            item.名称,
            { id: item.id }
        );
    });

    // ===================================
    // 職業.json
    // ===================================

    jobData.forEach(item =>
    {
        register(
            item.パッシブスキル,
            "職業",
            item.職業名,
            {
                id: item.id,
                skillType: "passive"
            }
        );

        register(
            item.職業スキル,
            "職業",
            item.職業名,
            {
                id: item.id,
                skillType: "job"
            }
        );
    });

    skillReverseIndex = index;
}
function getRaceSkills(race)
{
    if(!race)
    {
        return [];
    }

    const skillIds =
        race.スキル ?? [];

    // スキルが未登録の場合
    if(
        skillIds === null ||
        skillIds === ""
    )
    {
        return [];
    }

    // IDが1個の場合も配列にする
    const ids =
        Array.isArray(skillIds)
            ? skillIds
            : [skillIds];

    return ids.map(
        id => getSkillById(id)
    ).filter(
        skill => skill !== undefined
    );
}
function buildRaceTooltip(
    race,
    tooltip
)
{
    // 種族名
    const title =
        document.createElement(
            "h3"
        );

    title.textContent =
        race.種族名;

    tooltip.appendChild(
        title
    );

    // スキル一覧
    const skills =
        getRaceSkills(race);

    if(skills.length === 0)
    {
        const message =
            document.createElement(
                "p"
            );

        message.textContent =
            "スキルなし";

        tooltip.appendChild(
            message
        );

        return;
    }

    const heading =
        document.createElement(
            "div"
        );

    heading.textContent =
        "スキル";

    heading.style.fontWeight =
        "bold";

    heading.style.marginBottom =
        "6px";

    tooltip.appendChild(
        heading
    );

    // 各スキルを表示
    skills.forEach(
        skill =>
        {
            const skillElement =
                createTooltipSkill(
                    skill.スキル名,
                    skill.詳細 ??
                    "詳細情報なし"
                );

            tooltip.appendChild(
                skillElement
            );
        }
    );
}
function getJobSkills(job, skillType)
{
    if(!job)
    {
        return [];
    }

    let skillIds;

    if(skillType === "passive")
    {
        skillIds = job.パッシブスキル;
    }
    else if(skillType === "job")
    {
        skillIds = job.職業スキル;
    }
    else
    {
        return [];
    }

    if(
        skillIds === null ||
        skillIds === undefined ||
        skillIds === ""
    )
    {
        return [];
    }

    const ids =
        Array.isArray(skillIds)
            ? skillIds
            : [skillIds];

    return ids
        .map(id => getSkillById(id))
        .filter(skill => skill !== undefined);
}
function buildJobTooltip(
    job,
    jobType,
    tooltip
)
{
    // 見出し

    const title =
        document.createElement("h3");

    title.textContent =
        (jobType === "previous"
            ? "前職："
            : "現職：")
        + job.職業名;

    tooltip.appendChild(title);


    // パッシブスキル

    const passiveSkills =
        getJobSkills(
            job,
            "passive"
        );

    const passiveHeading =
        document.createElement("h4");

    passiveHeading.textContent =
        "パッシブスキル";

    tooltip.appendChild(
        passiveHeading
    );

    if(passiveSkills.length === 0)
    {
        const message =
            document.createElement("div");

        message.textContent =
            "なし";

        tooltip.appendChild(
            message
        );
    }

    passiveSkills.forEach(
        skill =>
        {
            const element =
                createTooltipSkill(
                    skill.スキル名,
                    skill.詳細 ??
                    "詳細情報なし"
                );

            tooltip.appendChild(
                element
            );
        }
    );


    // 前職の場合はここで終了

    if(jobType === "previous")
    {
        return;
    }


    // 現職の職業スキル

    const jobSkills =
        getJobSkills(
            job,
            "job"
        );

    const jobHeading =
        document.createElement("h4");

    jobHeading.textContent =
        "職業スキル";

    tooltip.appendChild(
        jobHeading
    );

    if(jobSkills.length === 0)
    {
        const message =
            document.createElement("div");

        message.textContent =
            "なし";

        tooltip.appendChild(
            message
        );
    }

    jobSkills.forEach(
        skill =>
        {
            const element =
                createTooltipSkill(
                    skill.スキル名,
                    skill.詳細 ??
                    "詳細情報なし"
                );

            tooltip.appendChild(
                element
            );
        }
    );
}
function getSelectedJob(
    selectId
)
{
    const select =
        document.getElementById(
            selectId
        );

    if(!select)
    {
        return null;
    }

    const selectedName =
        select.options[
            select.selectedIndex
        ]?.text;

    if(
        !selectedName ||
        selectedName === "未転職"
    )
    {
        return null;
    }

    const selectedValue =
        select.value;

    // IDで検索
    const jobById =
        jobData.find(
            job =>
                String(job.id) ===
                String(selectedValue)
        );

    if(jobById)
    {
        return jobById;
    }

    // NPCなど、職業名がvalueの場合
    return jobData.find(
        job =>
            job.職業名 ===
            selectedName
    ) ?? null;
}
// =======================================
// 能力値表示用
// =======================================

function formatStat(
    statName,
    value
)
{
    if(
        value === null ||
        value === undefined ||
        value === ""
    )
    {
        return null;
    }

    const number =
        Number(value);

    if(
        !Number.isFinite(number) ||
        number === 0
    )
    {
        return null;
    }

// ===================================
// 表示用の数値
// ===================================

let displayNumber;

// 必殺率・攻撃回数
if(
    statName === "必殺率" ||
    statName === "攻撃回数"
)
{
    // 整数でも小数点以下第1位まで表示
    displayNumber = Number.isInteger(number)
        ? number.toFixed(1)
        : String(number);
}
else
{
    displayNumber = String(number);
}

// ===================================
// 符号・単位
// ===================================

const sign =
    number > 0 ? "+" : "";

const suffix =
    statName === "必殺率"
        ? "%"
        : "";

return (
    statName +
    sign +
    displayNumber +
    suffix
);

}
// =======================================
// 浮動小数点誤差の軽減
// =======================================

function normalizeCalculatedNumber(value)
{
    const number = Number(value);

    if(!Number.isFinite(number))
    {
        return 0;
    }

    // 有効数字14桁で微小な計算誤差を軽減
    const normalized =
        Number(number.toPrecision(14));

    return Object.is(normalized, -0)
        ? 0
        : normalized;
}


// =======================================
// 五捨五超入
// =======================================

function roundHalfDown(value, digits = 0)
{
    const number =
        normalizeCalculatedNumber(value);

    const factor =
        10 ** digits;

    const absolute =
        Math.abs(number);

    const scaled =
        normalizeCalculatedNumber(
            absolute * factor
        );

    const integer =
        Math.floor(scaled);

    const fraction =
        normalizeCalculatedNumber(
            scaled - integer
        );

    // 0.5ちょうどは切り捨て
    // 0.5を超えた場合だけ切り上げ
    const rounded =
        fraction > 0.5
            ? integer + 1
            : integer;

    return normalizeCalculatedNumber(
        Math.sign(number) *
        rounded / factor
    );
}
// =======================================
// 四捨五入（負数も絶対値基準）
// =======================================

function roundHalfUp(value, digits = 0)
{
    const number =
        normalizeCalculatedNumber(value);

    const factor = 10 ** digits;

    const absolute =
        normalizeCalculatedNumber(
            Math.abs(number) * factor
        );

    const rounded =
        Math.floor(absolute + 0.5);

    return normalizeCalculatedNumber(
        Math.sign(number) *
        rounded / factor
    );
}
// =======================================
// 能力値一覧の表示
// =======================================

function appendStatSection(
    item,
    statNames,
    headingText,
    tooltip
)
{
    const statElements = [];

    statNames.forEach(
        statName =>
        {
            const text =
                formatStat(
                    statName,
                    item[statName]
                );

            if(text !== null)
            {
                const div =
                    document.createElement(
                        "div"
                    );

                div.textContent =
                    text;

                statElements.push(
                    div
                );
            }
        }
    );

    // 表示する能力値がない場合
    if(statElements.length === 0)
    {
        return;
    }

    // 見出し
    const heading =
        document.createElement(
            "h4"
        );

    heading.textContent =
        headingText;

    tooltip.appendChild(
        heading
    );

    // 能力値を表示
    statElements.forEach(
        element =>
        {
            tooltip.appendChild(
                element
            );
        }
    );
}
// =======================================
// 装備スキル取得
// =======================================

function getItemSkills(item)
{
    const skillIds =
        item.スキル ?? [];

    const ids =
        Array.isArray(skillIds)
            ? skillIds
            : [skillIds];

    return ids
        .filter(
            id =>
                id !== null &&
                id !== undefined &&
                id !== ""
        )
        .map(
            id => getSkillById(id)
        )
        .filter(
            skill => skill !== undefined
        );
}
// =======================================
// 装備詳細ツールチップ
// =======================================

function buildItemTooltip(
    item,
    tooltip,
    isGemModification = false,
    fixedCalculated = null
)
{
    // -----------------------
    // 装備名
    // -----------------------

    const title =
        document.createElement("h3");

    title.textContent =
        item.装備名;

    tooltip.appendChild(title);


// ===================================
// 戦闘能力値
// ===================================

if(fixedCalculated)
{
    // 固有装備は補正後値を表示
    appendCorrectedBattleStatSection(
        fixedCalculated,
        tooltip
    );
}
else if(isGemModification)
{
    // 宝石改造用の従来処理
    const modifiedItem = {
        ...item
    };

    BATTLE_STATS.forEach(
        statName =>
        {
            const value =
                item[statName];

            if(typeof value !== "number")
            {
                return;
            }

            modifiedItem[statName] =
                getGemModifiedValue(
                    statName,
                    value
                );
        }
    );

    appendStatSection(
        modifiedItem,
        BATTLE_STATS,
        "戦闘能力値",
        tooltip
    );
}
else
{
    // 通常の装備ツールチップ
    appendStatSection(
        item,
        BATTLE_STATS,
        "戦闘能力値",
        tooltip
    );
}


    // -----------------------
    // 基本能力値補正
    // -----------------------

    // 宝石改造でも変更しない
    appendStatSection(
        item,
        BASE_STATS,
        "基本能力値補正",
        tooltip
    );


    // -----------------------
    // スキル
    // -----------------------

    // 宝石改造ではスキルを表示しない
    if(!isGemModification)
    {
        const skills =
            getItemSkills(item);

        if(skills.length > 0)
        {
            const heading =
                document.createElement("h4");

            heading.textContent =
                "スキル";

            tooltip.appendChild(heading);

            skills.forEach(
                skill =>
                {
                    const element =
                        createTooltipSkill(
                            skill.スキル名,
                            skill.詳細 ??
                            "詳細情報なし"
                        );

                    tooltip.appendChild(
                        element
                    );
                }
            );
        }
    }
}
// =======================================
// 超レア称号のツールチップ
// =======================================

function buildSuperRareTooltip(
    superRare,
    tooltip
)
{
    // -----------------------
    // 超レア称号名
    // -----------------------

    const title =
        document.createElement("h3");

    title.textContent =
        superRare.超レア;

    tooltip.appendChild(title);

    // -----------------------
    // スキル一覧
    // -----------------------

    const skills =
        getItemSkills(superRare);

    if(skills.length === 0)
    {
        return;
    }

    const heading =
        document.createElement("h4");

    heading.textContent = "スキル";

    tooltip.appendChild(heading);

    skills.forEach(
        skill =>
        {
            const element =
                createTooltipSkill(
                    skill.スキル名,
                    skill.詳細 ?? "詳細情報なし"
                );

            tooltip.appendChild(element);
        }
    );
}
function showSkillTooltip(
    description,
    anchor
)
{
    // 非表示タイマーを解除
    clearTimeout(tooltipHideTimer);
    clearTimeout(skillTooltipHideTimer);

    const tooltip =
        document.getElementById(
            "skillTooltip"
        );

    // スキル詳細を設定
    tooltip.textContent =
        description ?? "詳細情報なし";

    // 先に表示してサイズを取得
    tooltip.style.left = "0px";
    tooltip.style.top = "0px";
    tooltip.style.display = "block";

    const anchorRect =
        anchor.getBoundingClientRect();

    const tooltipRect =
        tooltip.getBoundingClientRect();

    const margin = 8;

    // 基本は右側に表示
    let left =
        anchorRect.right;

    // 右端に収まらない場合は左側
    if(
        left + tooltipRect.width >
        window.innerWidth - margin
    )
    {
        left =
            anchorRect.left -
            tooltipRect.width;
    }

    // 左端にも収まらない場合
    left = Math.max(
        margin,
        Math.min(
            left,
            window.innerWidth -
            tooltipRect.width -
            margin
        )
    );

    // 縦位置
    let top =
        anchorRect.top;

    top = Math.max(
        margin,
        Math.min(
            top,
            window.innerHeight -
            tooltipRect.height -
            margin
        )
    );

    tooltip.style.left =
        `${left}px`;

    tooltip.style.top =
        `${top}px`;
}
function scheduleHideSkillTooltip()
{
if(sourceTooltipPinned)
{
    return;
}
    clearTimeout(skillTooltipHideTimer);

    skillTooltipHideTimer = setTimeout(
        () =>
        {
if(sourceTooltipPinned)
{
    return;
}
            const skillTooltip =
                document.getElementById(
                    "skillTooltip"
                );

            const focusedSkill =
                document.activeElement;

            const parentTooltip =
                document.getElementById(
                    "tooltip"
                );

            const focusedOnSkill =
                focusedSkill?.classList?.contains(
                    "tooltip-skill"
                ) &&
                parentTooltip.contains(focusedSkill);

            if(
                skillTooltip.matches(":hover") ||
                focusedOnSkill
            )
            {
                return;
            }

            skillTooltip.style.display =
                "none";
        },
        180
    );
}
function getFixedEquipmentDisplayName(item)
{
    switch(item.type)
    {
        case "race":
            return "種族：" + item.name;

        case "previousJob":
            return "前職：" + item.name;

        case "currentJob":
            return "現職：" + item.name;

        case "untransferred":
            return "（未転職）";
    }

    switch(item.group)
    {
        case "personality1":
            return "個性1：" + item.name;

        case "personality2":
            return "個性2：" + item.name;

        case "material":
            return "☆" + item.name;

        default:
            return item.name;
    }
}
// =======================================
// キャラメイク選択肢のプレビュー
// =======================================

function createSelectPreview(
    selectId,
    getTooltipItem
)
{
    const select =
        document.getElementById(selectId);

    if(!select)
    {
        console.warn(
            "選択欄が見つかりません:",
            selectId
        );

        return;
    }

    // 二重生成を防止
    if(select.dataset.previewCreated === "true")
    {
        return;
    }

    select.dataset.previewCreated = "true";

    // プレビュー全体
    const wrapper =
        document.createElement("div");

    wrapper.className =
        "select-preview-wrapper";

    // プレビューを開くボタン
    const button =
        document.createElement("button");

    button.type = "button";

    button.className =
        "select-preview-button";

// 現在の選択内容をボタンに表示
function updatePreviewButton()
{
    const selectedOption =
        select.selectedOptions[0];

    const selectedText =
        selectedOption
            ? selectedOption.textContent.trim()
            : "";

    const isDisabled =
        select.disabled;

    let displayText = "";

    // ===================================
    // 進行度
    // ===================================

    if(select.id === "npcPeriodSelect")
    {
        if(isDisabled)
        {
            displayText = "－";
        }
        else
        {
            displayText =
                selectedText ||
                "選択してください";
        }
    }

    // ===================================
    // 進行度選択待ちのNPC設定
    // ===================================

    else if(
        [
            "raceSelect",
            "previousJobSelect",
            "currentJobSelect"
        ].includes(select.id) &&
        isWaitingForProgress()
    )
    {
        displayText =
            "進行度を選択してください";
    }

    // ===================================
    // 使用不可能な項目
    // ===================================

    else if(
        isDisabled &&
        [
            "materialSelect",
            "personality1Select",
            "personality2Select"
        ].includes(select.id)
    )
    {
        displayText = "－";
    }

    // ===================================
    // 前職未選択の現職
    // ===================================

    else if(
        select.id === "currentJobSelect" &&
        isDisabled &&
        !selectedText
    )
    {
        const previousJobSelect =
            document.getElementById(
                "previousJobSelect"
            );

        const previousText =
            previousJobSelect
                ?.selectedOptions[0]
                ?.textContent.trim()
            ?? "";

        if(
            previousJobSelect?.value === "" &&
            previousText !== "未転職"
        )
        {
            displayText =
                "前職を選択してください";
        }
        else
        {
            displayText =
                "選択してください";
        }
    }

    // ===================================
    // 通常表示
    // ===================================

    else
    {
        displayText =
            selectedText ||
            "選択してください";
    }

    // ===================================
    // ボタンの表示更新
    // ===================================

    button.textContent =
        displayText;

    button.disabled =
        isDisabled;

    // プレースホルダー
    button.classList.toggle(
        "select-preview-placeholder",
        [
            "選択してください",
            "前職を選択してください",
            "進行度を選択してください"
        ].includes(displayText)
    );

    // 使用不可表示
    button.classList.toggle(
        "select-preview-unavailable",
        displayText === "－"
    );
}

    button.setAttribute(
        "aria-expanded",
        "false"
    );

    // 候補一覧
    const menu =
        document.createElement("div");

    menu.className =
        "select-preview-menu";

    menu.hidden = true;

    // 候補を生成する
    function updateMenu()
    {
    currentTouchPreview = null;
        menu.replaceChildren();

Array.from(select.options)
    .filter(
        option =>
            option.value !== "" &&
            option.textContent.trim() !== ""
    )
    .forEach(
        option =>
        {
            const row =
                document.createElement("button");

                row.type = "button";

                row.className =
                    "select-preview-option";

                row.textContent =
                    option.textContent;

                row.disabled =
                    option.disabled;

                // 実データを取得
                const item =
                    getTooltipItem(option);

// =======================================
// ツールチップ・スマホ対応
// =======================================

if(item && !row.disabled)
{
    // PC：マウスホバー
    row.addEventListener(
        "mouseenter",
        event =>
        {
            showTooltip(
                item,
                event.clientX,
                event.clientY,
                event.currentTarget
            );
        }
    );

    row.addEventListener(
        "mouseleave",
        hideTooltip
    );

    // スマホ：1回目に詳細、2回目に選択
    addTouchPreview(
        row,
        item
    );
}

                // 候補をクリックした場合
                row.addEventListener(
                    "click",
                    () =>
                    {
                        if(row.disabled)
                        {
                            return;
                        }

                        select.value =
                            option.value;

                        // 既存の変更処理を実行
                        select.dispatchEvent(
                            new Event(
                                "change",
                                { bubbles: true }
                            )
                        );

                        menu.hidden = true;

                        button.setAttribute(
                            "aria-expanded",
                            "false"
                        );

                        hideTooltip();
                    }
                );

                menu.appendChild(row);
            }
        );
    }

    // ボタンを押して開閉
    button.addEventListener(
        "click",
        () =>
        {
            const willOpen = menu.hidden;

            // 開く直前に候補を更新
            if(willOpen)
            {
                updateMenu();
            }

            menu.hidden = !willOpen;

            button.setAttribute(
                "aria-expanded",
                String(willOpen)
            );
        }
    );

    // Escapeキーで閉じる
    wrapper.addEventListener(
        "keydown",
        event =>
        {
            if(event.key === "Escape")
            {
                menu.hidden = true;

                button.setAttribute(
                    "aria-expanded",
                    "false"
                );

                button.focus();

                hideTooltip();
            }
        }
    );

wrapper.appendChild(button);
wrapper.appendChild(menu);

select.insertAdjacentElement(
    "afterend",
    wrapper
);

// 元のセレクトボックスを非表示
select.hidden = true;

// 現在の選択内容を表示
updatePreviewButton();

// 選択内容が変わったら表示を更新
select.addEventListener(
    "change",
    updatePreviewButton
);
// =======================================
// セーブデータ復元時の表示更新
// =======================================

select.addEventListener(
    "character-restored",
    updatePreviewButton
);
// 選択肢が再生成された場合にも対応
const observer =
    new MutationObserver(
        updatePreviewButton
    );

observer.observe(
    select,
    {
        childList: true,
        subtree: true,
        characterData: true,

        // disabledの変更を検出
        attributes: true,
        attributeFilter: [
            "disabled"
        ]
    }
);
// 前職の変更時に現職表示を更新
if(select.id === "currentJobSelect")
{
    const previousJobSelect =
        document.getElementById(
            "previousJobSelect"
        );

    if(previousJobSelect)
    {
        previousJobSelect.addEventListener(
            "change",
            () =>
            {
                // 他の変更処理が終わってから反映
                queueMicrotask(
                    updatePreviewButton
                );
            }
        );
    }
}
// =======================================
// NPC・進行度変更時の表示更新
// =======================================

if(
    [
        "raceSelect",
        "previousJobSelect",
        "currentJobSelect"
    ].includes(select.id)
)
{
    const npcSelect =
        document.getElementById(
            "npcSelect"
        );

    const npcPeriodSelect =
        document.getElementById(
            "npcPeriodSelect"
        );

    const refresh =
        () =>
        {
            queueMicrotask(
                updatePreviewButton
            );
        };

    npcSelect?.addEventListener(
        "change",
        refresh
    );

    npcPeriodSelect?.addEventListener(
        "change",
        refresh
    );
}
// =======================================
// メニュー外クリックで閉じる
// =======================================

document.addEventListener(
    "pointerdown",
    event =>
    {
        if(
            !isInsideSearchOrTooltip(
                event,
                wrapper
            )
        )
        {
            menu.hidden = true;

            button.setAttribute(
                "aria-expanded",
                "false"
            );

            hideTooltip();
        }
    }
);
}
// =======================================
// 個性のプレビュー情報取得
// =======================================

function getPersonalityPreviewItem(option)
{
    if(
        option.value === "" ||
        option.disabled
    )
    {
        return null;
    }

    const item =
        itemData.find(
            x =>
                String(x.id) ===
                String(option.value)
        );

    if(!item)
    {
        return null;
    }

    return {
        type: "item",
        id: item.id,
        name: item.装備名
    };
}
// =======================================
// 職業プレビュー情報取得
// =======================================

function getJobPreviewItem(
    option,
    type
)
{
    if(
        option.value === "" ||
        option.disabled ||
        option.textContent.trim() === "未転職"
    )
    {
        return null;
    }

    const job =
        jobData.find(
            x =>
                String(x.id) ===
                String(option.value)
        );

    if(!job)
    {
        return null;
    }

    return {
        type: type,
        id: job.id,
        name: option.textContent
    };
}
// =======================================
// 種族プレビュー情報取得
// =======================================

function getRacePreviewItem(option)
{
    if(
        option.value === "" ||
        option.disabled
    )
    {
        return null;
    }

    const race =
        raceData.find(
            r =>
                String(r.id) ===
                    String(option.value) ||
                r.種族名 ===
                    option.value ||
                r.種族名 ===
                    option.textContent.trim()
        );

    if(!race)
    {
        return null;
    }

    return {
        type: "race",
        id: race.id,
        name: race.種族名
    };
}
// =======================================
// ゴーレム改造ツールチップ設定
// =======================================

function attachGolemTooltip(
    element,
    mod
)
{
    if(!element || !mod)
    {
        return;
    }

    const tooltipItem = {
        type: "golem",
        id: mod.id,
        name: mod.名称
    };

    element.classList.add(
        "golem-tooltip-target"
    );

    element.addEventListener(
        "mouseenter",
        event =>
        {
            showTooltip(
                tooltipItem,
                event.clientX,
                event.clientY,
                event.currentTarget
            );
        }
    );

    element.addEventListener(
        "mouseleave",
        hideTooltip
    );
}
// =======================================
// 親ツールチップの表示位置
// =======================================

function positionTooltip(
    tooltip,
    anchor
)
{
    const anchorRect =
        anchor.getBoundingClientRect();

    const tooltipRect =
        tooltip.getBoundingClientRect();

    const margin = 8;
    const gap = 12;

    const screenWidth =
        window.innerWidth;

    const screenHeight =
        window.innerHeight;

    // 左右の空きスペース
    const rightSpace =
        screenWidth - anchorRect.right - margin;

    const leftSpace =
        anchorRect.left - margin;

    let left;

    // 右側に収まる
    if(
        rightSpace >= tooltipRect.width + gap
    )
    {
        left =
            anchorRect.right + gap;
    }

    // 左側に収まる
    else if(
        leftSpace >= tooltipRect.width + gap
    )
    {
        left =
            anchorRect.left -
            tooltipRect.width -
            gap;
    }

    // どちらにも収まらない
    else
    {
        if(rightSpace >= leftSpace)
        {
            left =
                anchorRect.right + gap;
        }
        else
        {
            left =
                anchorRect.left -
                tooltipRect.width -
                gap;
        }
    }

    // 画面内に収める
    left = Math.max(
        margin,
        Math.min(
            left,
            screenWidth -
            tooltipRect.width -
            margin
        )
    );

    // 縦位置は対象の上端に合わせる
    let top =
        anchorRect.top;

    top = Math.max(
        margin,
        Math.min(
            top,
            screenHeight -
            tooltipRect.height -
            margin
        )
    );

    tooltip.style.left =
        `${left}px`;

    tooltip.style.top =
        `${top}px`;
}
// =======================================
// 宝石改造の戦闘能力値補正
// =======================================

function getGemModifiedValue(statName, value)
{
    if(typeof value !== "number")
    {
        return value;
    }

    // 魔法防御力だけ1/4
    if(statName === "魔法防御力")
    {
        return value / 4;
    }

    // その他の戦闘能力値は1/2
    return value / 2;
}
// =======================================
// スマホ用：ツールチップ確認後に選択
// =======================================

// =======================================
// スマホ用：ツールチップ確認後に選択
// =======================================

function handleTouchTooltipSelection(
    event,
    item,
    previewState,
    onSelect,
    gemModification = false,
    tooltipType = "item"
)
{
    const isTouch =
        event.pointerType === "touch" ||
        window.matchMedia(
            "(hover: none) and (pointer: coarse)"
        ).matches;

    // PCでは1クリックで確定
    if(!isTouch)
    {
        onSelect();
        return;
    }

    const itemId =
        String(item.id);

    // 1回目：詳細表示
    if(previewState.selectedId !== itemId)
    {
        previewState.selectedId = itemId;

        showTooltip(
            {
                type: tooltipType,
                id: item.id,
                name:
                    tooltipType === "superRare"
                        ? item.超レア
                        : item.装備名,
                gemModification
            },
            event.clientX,
            event.clientY,
            event.currentTarget
        );

        return;
    }

    // 2回目：選択確定
    previewState.selectedId = null;

    hideTooltip();
    onSelect();
}
// =======================================
// キャラメイク選択肢のスマホ対応
// =======================================

// 現在、詳細を確認している選択肢
let currentTouchPreview = null;

function addTouchPreview(
    element,
    tooltipItem
)
{
    element.addEventListener(
        "click",
        event =>
        {
            // キーボードによる選択は通常どおり
            if(event.detail === 0)
            {
                return;
            }

            // タッチ操作かどうか
            const isTouch =
                event.pointerType === "touch" ||
                window.matchMedia(
                    "(hover: none) and (pointer: coarse)"
                ).matches;

            // PCでは通常どおり
            if(!isTouch)
            {
                return;
            }

            // 同じ選択肢を2回目にタップ
            if(currentTouchPreview === element)
            {
                currentTouchPreview = null;

                hideTooltip();

                // 既存の選択処理へ進む
                return;
            }

            // -----------------------
            // 1回目のタップ
            // -----------------------

            currentTouchPreview = element;

            // 既存の選択処理を実行させない
            event.preventDefault();

            event.stopImmediatePropagation();

            // ツールチップを表示
            showTooltip(
                tooltipItem,
                event.clientX,
                event.clientY,
                element
            );
        },
        true
    );
}
// =======================================
// 進行度の選択待ち判定
// =======================================

function isWaitingForProgress()
{
    // ユーザーメイクなら対象外
    if(state.npc === "ユーザーメイク")
    {
        return false;
    }

    const npcPeriodSelect =
        document.getElementById(
            "npcPeriodSelect"
        );

    if(!npcPeriodSelect)
    {
        return false;
    }

    // 進行度が選択不要なら対象外
    if(npcPeriodSelect.disabled)
    {
        return false;
    }

    // 選択可能だが未選択
    return npcPeriodSelect.value === "";
}
// =======================================
// 獲得スキルIDの重複排除
// =======================================

function setAcquiredSkills(skillIds)
{
    state.acquiredSkillIds = [
        ...new Set(
            skillIds
                .filter(
                    id =>
                        id !== null &&
                        id !== undefined &&
                        id !== ""
                )
                .map(Number)
                .filter(Number.isFinite)
        )
    ];
}

// =======================================
// 装備枠数計算
// =======================================

function calculateEquipmentSlots(
    level,
    skillIds,
    skillSlotBonus,
    golemSlotBonus
)
{
    const skills =
        new Set(skillIds.map(Number));

// ① [才能]の有無
const hasTalent =
    skills.has(33100);

// ② ベース装備枠数
let slots =
    getBaseEquipmentSlots(
        level,
        hasTalent
    );

if(slots === null)
{
    return null;
}


    // ③ 倍率
    const hasDouble =
        skills.has(33101);

    const hasHalf =
        skills.has(33108);

    if(hasDouble && !hasHalf)
    {
        slots *= 2;
    }
    else if(hasHalf && !hasDouble)
    {
        slots =
            Math.ceil(slots / 2);
    }

    // ④ スキルの固定値増減
    slots += skillSlotBonus;

    // ⑤ ゴーレム改造の増減
    slots += golemSlotBonus;

    return slots;
}

// =======================================
// ゴーレム改造の装備枠増減（共通計算）
// =======================================

function calculateGolemSlotBonusFromMods(golemMods)
{
    let total = 0;

    const acquiredMods =
        new Set(
            (golemMods ?? []).map(Number)
        );

    golemModData.forEach(
        mod =>
        {
            if(
                acquiredMods.has(
                    Number(mod.id)
                )
            )
            {
                total +=
                    Number(mod.装備枠) || 0;
            }
        }
    );

    return total;
}

// =======================================
// 現在のゴーレム改造による装備枠増減
// =======================================

function getGolemSlotBonus()
{
    return calculateGolemSlotBonusFromMods(
        state.golemMods
    );
}

// =======================================
// スキルによる装備枠増減（共通計算）
// =======================================

function calculateSkillSlotBonusFromIds(activeSkillIds)
{
    let total = 0;

    const activeIds =
        new Set(
            (activeSkillIds ?? []).map(Number)
        );

    skillData.forEach(
        skill =>
        {
            if(
                !activeIds.has(
                    Number(skill.id)
                )
            )
            {
                return;
            }

            const effects =
                skill.効果詳細 ?? [];

            effects.forEach(
                effect =>
                {
                    if(
                        effect.効果タイプ === "加算" &&
                        effect.対象 === "装備枠"
                    )
                    {
                        const value =
                            Number(effect.効果);

                        if(Number.isFinite(value))
                        {
                            total += value;
                        }
                    }
                }
            );
        }
    );

    return total;
}

// =======================================
// 現在のスキルによる装備枠増減
// =======================================

function getSkillSlotBonus()
{
    return calculateSkillSlotBonusFromIds(
        state.activeSkillIds
    );
}
// =======================================
// 装備枠数とスキルを独立同期
// =======================================

function synchronizeEquipmentSkillsAndSlotsForContext(
    context
)
{
    if(!context)
    {
        return null;
    }

    // 装備枠数は0から開始
    context.equipmentSlots = 0;

    const seen = new Set();

    for(let i = 0; i < 65; i++)
    {
        const current =
            context.equipmentSlots;

        // 循環検出
        if(seen.has(current))
        {
            context.equipmentSlots =
                Math.min(...seen);

            console.warn(
                "独立計算：装備枠数の循環を検出"
            );

            break;
        }

        seen.add(current);

        // ===================================
        // 獲得スキル
        // ===================================

        context.acquiredSkillIds =
            calculateAcquiredSkillsFromContext(
                context
            );

        // ===================================
        // 有効スキル
        // ===================================

        const activeResult =
            calculateActiveSkillsFromIds(
                context.acquiredSkillIds,
                context.level
            );

        context.activeSkillIds =
            activeResult.active;

        context.inactiveSkillIds =
            activeResult.inactive;

        // ===================================
        // 装備枠数
        // ===================================

        const next =
            calculateEquipmentSlots(
                Number(context.level),
                context.activeSkillIds,
                calculateSkillSlotBonusFromIds(
                    context.activeSkillIds
                ),
                calculateGolemSlotBonusFromMods(
                    context.golemMods
                )
            );

        if(next === current)
        {
            break;
        }

        context.equipmentSlots =
            next;
    }

    // 最終枠数に対応したスキルを確定
    context.acquiredSkillIds =
        calculateAcquiredSkillsFromContext(
            context
        );

    const finalActive =
        calculateActiveSkillsFromIds(
            context.acquiredSkillIds,
            context.level
        );

    context.activeSkillIds =
        finalActive.active;

    context.inactiveSkillIds =
        finalActive.inactive;

    return context;
}

// =======================================
// 装備枠数の更新
// =======================================

// スキルが装備枠数を変化させる場合も整合性を取る。
function synchronizeEquipmentSkillsAndSlots()
{
const performanceStart = performance.now();

try
{
    updateEquipmentCalculated();
    state.equipmentSlots = 0;
    const seen = new Set();

    for(let i = 0; i < 65; i++)
    {
        const current = state.equipmentSlots;
        if(seen.has(current))
        {
            // 減少スキルなどによる循環は無限ループさせない
            state.equipmentSlots = Math.min(...seen);
            console.warn("装備枠数の循環を検出。小さい枠数を暫定採用しました");
            break;
        }
        seen.add(current);

        updateAcquiredSkills();
        updateActiveSkills();

        const next = calculateEquipmentSlots(
            Number(state.level),
            state.activeSkillIds,
            getSkillSlotBonus(),
            getGolemSlotBonus()
        );
        if(next === current) break;
        state.equipmentSlots = next;
    }

    // 最終的に採用した枠数に対応したスキルを保存
    updateAcquiredSkills();
    updateActiveSkills();
    updateEquipmentSlotDisplay();
}
finally
{
    recordPerformanceTime(
        "装備枠・スキル再計算",
        performance.now() - performanceStart
    );
}
}

function updateEquipmentSlots()
{
    synchronizeEquipmentSkillsAndSlots();
    updateNormalEquipmentArea(false);
    console.log("装備枠数:", state.equipmentSlots);
}
// =======================================
// 倍率の表示用フォーマット
// 小数点以下第3位で四捨五入
// =======================================
function formatMultiplierDisplay(value)
{
    const number = Number(value);

    if(!Number.isFinite(number))
    {
        return String(value);
    }

    return String(
        Math.round(
            (number + Number.EPSILON) * 100
        ) / 100
    );
}
// =======================================
// スキルから装備倍率を独立計算
// =======================================

function calculateEquipmentMultipliersFromValues(
    activeSkillIds,
    level
)
{
    const result = {};

    EQUIPMENT_MULTIPLIER_TARGETS.forEach(
        target =>
        {
            result[target] = 1;
        }
    );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    const numericLevel =
        Number(level) || 1;

    skillData.forEach(
        skill =>
        {
            if(!activeIds.has(Number(skill.id)))
            {
                return;
            }

            const effects =
                skill.効果詳細 ?? [];

            if(!Array.isArray(effects))
            {
                return;
            }

            effects.forEach(
                effect =>
                {
                    const target =
                        effect.対象;

                    if(
                        !EQUIPMENT_MULTIPLIER_TARGETS
                            .includes(target)
                    )
                    {
                        return;
                    }

                    const value =
                        Number(effect.効果);

                    if(!Number.isFinite(value))
                    {
                        return;
                    }

                    let multiplier = 1;

                    if(
                        effect.効果タイプ === "乗算"
                    )
                    {
                        multiplier = value;
                    }
                    else if(
                        effect.効果タイプ ===
                        "レベル乗算"
                    )
                    {
                        multiplier =
                            1 + numericLevel * value;
                    }
                    else
                    {
                        return;
                    }

                    result[target] =
                        normalizeCalculatedNumber(
                            result[target] *
                            multiplier
                        );
                }
            );
        }
    );

    return result;
}

// =======================================
// 現在の装備倍率を計算
// =======================================

function calculateEquipmentMultipliers()
{
    return calculateEquipmentMultipliersFromValues(
        state.activeSkillIds,
        state.level
    );
}
// =======================================
// 装備倍率の更新
// =======================================

function updateEquipmentMultipliers()
{
    state.equipmentMultipliers =
        calculateEquipmentMultipliers();
}
// =======================================
// アイテムステータス倍率を独立計算
// =======================================

function calculateItemStatMultipliersFromIds(
    activeSkillIds
)
{
    const result = {};

    ITEM_STAT_MULTIPLIER_TARGETS.forEach(
        statName =>
        {
            result[statName] = 1;
        }
    );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    skillData.forEach(
        skill =>
        {
            if(!activeIds.has(Number(skill.id)))
            {
                return;
            }

            const categories =
                Array.isArray(skill.スキル分類)
                    ? skill.スキル分類
                    : [skill.スキル分類];

            if(
                !categories.includes(
                    "アイテムステータス倍率"
                )
            )
            {
                return;
            }

            const effects =
                skill.効果詳細 ?? [];

            if(!Array.isArray(effects))
            {
                return;
            }

            effects.forEach(
                effect =>
                {
                    const target =
                        effect.対象;

                    if(
                        !ITEM_STAT_MULTIPLIER_TARGETS
                            .includes(target)
                    )
                    {
                        return;
                    }

                    if(
                        effect.効果タイプ !== "乗算"
                    )
                    {
                        return;
                    }

                    const value =
                        Number(effect.効果);

                    if(!Number.isFinite(value))
                    {
                        return;
                    }

                    result[target] =
                        normalizeCalculatedNumber(
                            result[target] * value
                        );
                }
            );
        }
    );

    return result;
}

// =======================================
// 現在のアイテムステータス倍率を計算
// =======================================

function calculateItemStatMultipliers()
{
    return calculateItemStatMultipliersFromIds(
        state.activeSkillIds
    );
}
// =======================================
// アイテムステータス倍率を更新
// =======================================

function updateItemStatMultipliers()
{
    state.itemStatMultipliers =
        calculateItemStatMultipliers();
}
// =======================================
// スキル一覧を統合して重複排除
// =======================================

function calculateAcquiredSkillIds(skillLists)
{
    const skillIds = new Set();

    skillLists.forEach(
        list =>
        {
            if(!Array.isArray(list))
            {
                return;
            }

            list.forEach(
                id =>
                {
                    const skillId =
                        Number(id);

                    if(
                        Number.isInteger(skillId) &&
                        skillId > 0
                    )
                    {
                        skillIds.add(
                            skillId
                        );
                    }
                }
            );
        }
    );

    return [...skillIds];
}
// =======================================
// 現在のキャラクターの獲得スキルを保存
// =======================================

function collectFixedEquipmentSkills(
    skillLists
)
{
    state.acquiredSkillIds =
        calculateAcquiredSkillIds(
            skillLists
        );

    console.log(
        "獲得スキルID:",
        state.acquiredSkillIds
    );
}
// =======================================
// スキルオブジェクトからIDを取得
// =======================================

function getSkillId(skill)
{
    if(!skill || typeof skill !== "object")
    {
        return null;
    }

    const id =
        skill.id ??
        skill.スキルID;

    if(
        id === null ||
        id === undefined ||
        id === ""
    )
    {
        return null;
    }

    const numberId = Number(id);

    return (
        Number.isInteger(numberId) &&
        numberId > 0
    )
        ? numberId
        : null;
}
// =======================================
// 装備の追加スキルを独立して収集
// =======================================

function collectAdditionalEquipmentSkillsFromContext(
    skillLists,
    context
)
{
    // ===================================
    // ① 魔造素材の超レア称号
    // ===================================

    const material =
        context.materialCalculated;

    if(
        material &&
        material.superRareId != null
    )
    {
        const superRare =
            superRareData.find(
                item =>
                    String(item.id) ===
                    String(material.superRareId)
            );

        if(superRare)
        {
            const skillIds =
                superRare.スキル ?? [];

            skillLists.push(
                Array.isArray(skillIds)
                    ? [...skillIds]
                    : [skillIds]
            );
        }
    }

    // ===================================
    // ② 通常装備
    // ===================================

    (context.equipment ?? []).forEach(
        (equipment, index) =>
        {
            // 有効な装備枠か確認
            if(
                !isNormalEquipmentEffectiveForContext(
                    index,
                    context
                )
            )
            {
                return;
            }

            // 装備本体が未設定
            if(
                !equipment ||
                equipment.itemId == null
            )
            {
                return;
            }

            // 計算済み装備情報
            const calculated =
                context.equipmentCalculated?.[
                    index
                ];

            if(!calculated)
            {
                return;
            }

            // 装備スキルを取得
            const skillIds =
                calculated.skillIds ?? [];

            if(skillIds.length > 0)
            {
                skillLists.push(
                    [...skillIds]
                );
            }
        }
    );
}
// =======================================
// 現在の装備から追加スキルを収集
// =======================================

function collectAdditionalEquipmentSkills(
    skillLists
)
{
    collectAdditionalEquipmentSkillsFromContext(
        skillLists,
        {
            materialCalculated:
                state.materialCalculated,

            equipment:
                state.equipment,

            equipmentCalculated:
                state.equipmentCalculated,

            equipmentSlots:
                state.equipmentSlots,

            character:
                getCurrentEquipmentCharacter()
        }
    );
}
// =======================================
// 固有装備からスキル一覧を収集
// =======================================

function collectSkillsFromFixedEquipment(
    fixedEquipment
)
{
    const skillLists = [];

    const addSkills = skills =>
    {
        if(!Array.isArray(skills))
        {
            return;
        }

        const ids = [];

        skills.forEach(
            skill =>
            {
                const id =
                    getSkillId(skill);

                if(id !== null)
                {
                    ids.push(id);
                }
            }
        );

        if(ids.length > 0)
        {
            skillLists.push(ids);
        }
    };

    (fixedEquipment ?? []).forEach(
        equipment =>
        {
            if(!equipment)
            {
                return;
            }

            // 種族
            if(equipment.type === "race")
            {
                const race =
                    raceData.find(
                        r =>
                            String(r.id) ===
                            String(equipment.id)
                    );

                if(race)
                {
                    addSkills(
                        getRaceSkills(race)
                    );
                }
            }

            // 前職
            else if(
                equipment.type === "previousJob"
            )
            {
                const job =
                    jobData.find(
                        j =>
                            String(j.id) ===
                            String(equipment.id)
                    );

                if(job)
                {
                    addSkills(
                        getJobSkills(
                            job,
                            "passive"
                        )
                    );
                }
            }

            // 現職
            else if(
                equipment.type === "currentJob"
            )
            {
                const job =
                    jobData.find(
                        j =>
                            String(j.id) ===
                            String(equipment.id)
                    );

                if(job)
                {
                    addSkills(
                        getJobSkills(
                            job,
                            "passive"
                        )
                    );

                    addSkills(
                        getJobSkills(
                            job,
                            "job"
                        )
                    );
                }
            }

            // 装備・個性・魔造素材
            else if(equipment.type === "item")
            {
                const item =
                    itemData.find(
                        i =>
                            String(i.id) ===
                            String(equipment.id)
                    );

                if(item)
                {
                    addSkills(
                        getItemSkills(item)
                    );
                }
            }

            // ゴーレム改造
            else if(equipment.type === "golem")
            {
                const modification =
                    golemModData.find(
                        mod =>
                            String(mod.id) ===
                            String(equipment.id)
                    );

                if(modification)
                {
                    addSkills(
                        getItemSkills(
                            modification
                        )
                    );
                }
            }
        }
    );

    return skillLists;
}
// =======================================
// 獲得スキル全体を独立計算
// =======================================

function calculateAcquiredSkillsFromContext(
    context
)
{
    // 固有装備スキル
    const skillLists =
        collectSkillsFromFixedEquipment(
            context.fixedEquipment
        );

    // 通常装備・魔造素材の追加スキル
    collectAdditionalEquipmentSkillsFromContext(
        skillLists,
        context
    );

    // 重複排除
    return calculateAcquiredSkillIds(
        skillLists
    );
}
// =======================================
// 保存コンテキスト：一時キャッシュ
// =======================================

const savedContextCacheDebug = {
    enabled: true,
    active: false,
    context: null,
    hits: 0,
    misses: 0
};

function beginSavedContextCache()
{
    savedContextCacheDebug.active = true;
    savedContextCacheDebug.context = null;
}

function endSavedContextCache()
{
    savedContextCacheDebug.active = false;
    savedContextCacheDebug.context = null;
}

function showSavedContextCacheReport()
{
    console.table({
        hits: savedContextCacheDebug.hits,
        misses: savedContextCacheDebug.misses
    });
}

function resetSavedContextCacheReport()
{
    savedContextCacheDebug.hits = 0;
    savedContextCacheDebug.misses = 0;
}

// =======================================
// 保存データの基本計算コンテキスト
// =======================================

function createSavedCharacterBaseContextUncached(savedData)
{
    if(
        !savedData ||
        typeof savedData !== "object"
    )
    {
        return null;
    }
// =======================================
// 保存コンテキスト生成：計測開始
// =======================================

const savedContextPerformanceStart =
    performance.now();
const context = {
    // 保存データのコピー
        data:
            structuredClone(savedData),

        // レベル
        level:
            Number(savedData.level) || 1,

        // 通常装備
        equipment:
            structuredClone(
                savedData.equipment ?? []
            ),

        // ゴーレム改造
        golemMods:
            structuredClone(
                savedData.golemMods ?? []
            ),

        // 装備条件判定用キャラクター
        character:
            getEquipmentCharacterFromData(
                savedData
            ),

// 固有装備を保存データから再生成
fixedEquipment:
    calculateFixedEquipmentFromData(
        savedData
    ),

materialCalculated:
    calculateMaterialFromSettings(
        savedData.materialEquipment
    ),
equipmentCalculated: [],
equipmentSlots: 0,
        
        acquiredSkillIds: [],
        activeSkillIds: [],
        inactiveSkillIds: []
    };

    // 通常装備を独立計算
context.equipmentCalculated =
    calculateEquipmentFromContext(
        context
    );

// 装備枠数とスキルを独立同期
synchronizeEquipmentSkillsAndSlotsForContext(
    context
);

// 装備倍率
context.equipmentMultipliers =
    calculateEquipmentMultipliersFromValues(
        context.activeSkillIds,
        context.level
    );

// アイテムステータス倍率
context.itemStatMultipliers =
    calculateItemStatMultipliersFromIds(
        context.activeSkillIds
    );

// 通常装備全体の補正後値を計算
calculateCorrectedEquipmentFromContext(
    context
);

// 固有装備の計算結果を生成
context.fixedEquipmentCalculated =
    calculateFixedEquipmentCalculatedFromContext(
        context
    );

// 固有装備の補正後値を計算
calculateCorrectedFixedEquipmentFromContext(
    context
);

// 基本能力値の装備補正
context.equipmentBaseStatBonuses =
    calculateEquipmentBaseStatBonusesFromContext(
        context
    );

// 最終基本能力値（下限1）
context.calculatedBaseStats =
    calculateBaseStatsFromValues(
        context.data,
        context.equipmentBaseStatBonuses
    );

// 装備戦闘能力値
const battleResult =
    calculateEquipmentBattleStatsFromContext(
        context
    );

context.equipmentBattleStats =
    battleResult.battleStats;

context.isUnarmed =
    battleResult.isUnarmed;

// =======================================
// 保存コンテキスト生成：計測終了
// =======================================

recordPerformanceTime(
    "保存コンテキスト生成",
    performance.now() -
        savedContextPerformanceStart
);

return context;
}
// =======================================
// 保存コンテキスト：キャッシュ対応
// =======================================

function createSavedCharacterBaseContext(savedData)
{
    if(
        !savedContextCacheDebug.enabled ||
        !savedContextCacheDebug.active
    )
    {
        return createSavedCharacterBaseContextUncached(
            savedData
        );
    }

    if(!savedData || typeof savedData !== "object")
    {
        return null;
    }

    if(savedContextCacheDebug.context !== null)
    {
        savedContextCacheDebug.hits++;

        return savedContextCacheDebug.context;
    }

    savedContextCacheDebug.misses++;

    const context =
        createSavedCharacterBaseContextUncached(
            savedData
        );

    savedContextCacheDebug.context = context;

    return context;
}

// =======================================
// 現在のキャラクターの獲得スキルを更新
// =======================================

function updateAcquiredSkills()
{
    state.acquiredSkillIds =
        calculateAcquiredSkillsFromContext({
            fixedEquipment:
                state.fixedEquipment,

            materialCalculated:
                state.materialCalculated,

            equipment:
                state.equipment,

            equipmentCalculated:
                state.equipmentCalculated,

            equipmentSlots:
                state.equipmentSlots,

            character:
                getCurrentEquipmentCharacter()
        });

    console.log(
        "獲得スキルID:",
        state.acquiredSkillIds
    );

    updatePartySettingsUI();
}
// =======================================
// スキル有効条件の判定
// =======================================

function isSkillActive(
    skill,
    level,
    conditions = {}
)
{
    if(!skill)
    {
        return false;
    }

    const skillType =
        skill.スキルタイプ ??
        "通常スキル";

    const conditionList =
        skillType.split("|");

    return conditionList.every(condition =>
    {
        condition = condition.trim();

        // 通常スキル
        if(condition === "通常スキル")
        {
            return true;
        }

        // Lv条件
        const levelMatch =
            condition.match(/^Lv(\d+)以上$/);

        if(levelMatch)
        {
            const requiredLevel =
                Number(levelMatch[1]);

            return (
                Number.isFinite(Number(level)) &&
                Number(level) >= requiredLevel
            );
        }

        // 攻撃回数1回限定
        if(condition === "1回攻撃時限定スキル")
        {
            // 攻撃回数未確定なら判定保留
            if(conditions.attackCount == null)
            {
                return true;
            }

            return (
                Number(conditions.attackCount) === 1
            );
        }

        // 異性存在時限定
        if(condition === "異性存在時限定スキル")
        {
            // 異性人数未確定なら判定保留
            if(
                conditions.oppositeGenderCount == null
            )
            {
                return true;
            }

            return (
                Number(
                    conditions.oppositeGenderCount
                ) > 0
            );
        }
// 同性存在時限定スキル
if(condition === "同性存在時限定スキル")
{
    // 人数未確定なら判定保留
    if(conditions.sameGenderCount == null)
    {
        return true;
    }

    return (
        Number(conditions.sameGenderCount) > 0
    );
}
// 格闘時限定スキル
if(condition === "格闘時限定スキル")
{
    // 格闘状態が未確定なら判定保留
    if(conditions.isUnarmed == null)
    {
        return true;
    }

    return conditions.isUnarmed === true;
}
// 命中精度が攻撃力の2倍以上
if(
    condition === "命中>攻撃×2時限定"
)
{
    // 命中精度の途中計算が未確定なら判定保留
    if(
        conditions.accuracyBeforeCondition == null ||
        conditions.attackPower == null
    )
    {
        return true;
    }

    return (
        Number(conditions.accuracyBeforeCondition) >=
        Number(conditions.attackPower) * 2
    );
}
        // 未対応条件は無効
        return false;
    });
}
// =======================================
// マスター職スキルによる上位互換判定
// =======================================

function isOverriddenByMasterSkill(
    skill,
    acquiredSkillIds,
    level,
    conditions = {}
)
{
    if(
        !skill ||
        skill.カテゴリー !== "職業スキル"
    )
    {
        return false;
    }

    const id = Number(skill.id);

    // 非マスター職の偶数IDのみ対象
    if(
        !Number.isInteger(id) ||
        id % 2 !== 0
    )
    {
        return false;
    }

    const masterId = id + 1;

    // 対応するマスター職スキルを獲得しているか
    const acquiredIds = new Set(
        (acquiredSkillIds ?? []).map(Number)
    );

    if(!acquiredIds.has(masterId))
    {
        return false;
    }

    const masterSkill =
        skillData.find(
            s => Number(s.id) === masterId
        );

    if(
        !masterSkill ||
        masterSkill.カテゴリー !== "職業スキル"
    )
    {
        return false;
    }

    // 対応するマスター職スキルであることを確認
    if(
        !String(masterSkill.スキル名 ?? "")
            .includes("マスター")
    )
    {
        return false;
    }

    // マスター側が有効な場合のみ下位スキルを無効化
    return isSkillActive(
        masterSkill,
        level,
        conditions
    );
}
// =======================================
// 獲得スキルの有効・無効を独立計算
// =======================================

function calculateActiveSkillsFromIds(
    acquiredSkillIds,
    level,
    conditions = {}
)
{
    const numericLevel =
        Number(level);

    const acquired =
        acquiredSkillIds ?? [];

    const active = [];
    const inactive = [];

    acquired.forEach(id =>
    {
        const skill =
            skillData.find(
                s => Number(s.id) === Number(id)
            );

const conditionMet =
    isSkillActive(
        skill,
        numericLevel,
        conditions
    );

const overridden =
    isOverriddenByMasterSkill(
        skill,
        acquired,
        numericLevel,
        conditions
    );

if(conditionMet && !overridden)
{
            active.push(Number(id));
        }
        else
        {
            inactive.push(Number(id));
        }
    });

    return {
        active,
        inactive
    };
}
// =======================================
// 戦闘能力値計算用の有効スキル判定
// =======================================

function calculateBattleActiveSkillsFromIds({
    acquiredSkillIds,
    level,
    oppositeGenderCount,
    sameGenderCount,
    attackCount,
    isUnarmed
})
{
    return calculateActiveSkillsFromIds(
        acquiredSkillIds,
        level,
        {
            oppositeGenderCount,
            sameGenderCount,
            attackCount,
            isUnarmed
        }
    );
}
// =======================================
// 現在キャラクターの戦闘用スキル判定
// =======================================

function getCurrentBattleActiveSkills()
{
    // 装備枠同期後の獲得スキルを使用
    const acquiredSkillIds =
        state.acquiredSkillIds ?? [];

    // 攻撃回数は一次判定済みのスキルで計算
    const attackCountResult =
        calculateCurrentAttackCount();

    if(!attackCountResult)
    {
        return null;
    }

    return calculateBattleActiveSkillsFromIds({
        acquiredSkillIds,

        level:
            state.level,

        oppositeGenderCount:
            state.partySettings
                ?.oppositeGenderCount ?? 0,

        sameGenderCount:
            state.partySettings?.sameGenderCount ?? 0,

        attackCount:
            attackCountResult.value,

        isUnarmed: state.isUnarmed,
    });
}
// =======================================
// 逆引き用：現在の戦闘スキル状態
// =======================================

function getCurrentReverseBattleSkillStatus()
{
    const battleSkills =
        getCurrentBattleActiveSkills();

    if(!battleSkills)
    {
        return null;
    }

    const active = new Set(
        battleSkills.active.map(Number)
    );

    const inactive = new Set(
        battleSkills.inactive.map(Number)
    );

    // 命中精度の途中計算による条件判定
    const accuracyResult =
        calculateCurrentAccuracy();

    if(accuracyResult?.accuracySkillStatus)
    {
        for(
            const id of
            accuracyResult.accuracySkillStatus.active
        )
        {
            active.add(Number(id));
            inactive.delete(Number(id));
        }

        for(
            const id of
            accuracyResult.accuracySkillStatus.inactive
        )
        {
            active.delete(Number(id));
            inactive.add(Number(id));
        }
    }

    return {
        active,
        inactive
    };
}
// =======================================
// 保存キャラクターの戦闘用スキル判定
// =======================================

function getSavedBattleActiveSkills()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    // 保存キャラクターの攻撃回数
    const attackCountResult =
        calculateSavedAttackCount();

    if(!attackCountResult)
    {
        return null;
    }

    return calculateBattleActiveSkillsFromIds({
        acquiredSkillIds:
            context.acquiredSkillIds,

        level:
            context.level,

        oppositeGenderCount:
            savedData.partySettings
                ?.oppositeGenderCount ?? 0,

        sameGenderCount:
            savedData.partySettings?.sameGenderCount ?? 0,

        attackCount:
            attackCountResult.value,

        isUnarmed: context.isUnarmed,
    });
}
// =======================================
// 現在の所持スキルの有効状態を更新
// =======================================

function updateActiveSkills()
{
    const result =
        calculateActiveSkillsFromIds(
            state.acquiredSkillIds,
            state.level,
            {
                oppositeGenderCount:
                    state.partySettings
                        ?.oppositeGenderCount ?? 0,

                sameGenderCount:
                    state.partySettings
                        ?.sameGenderCount ?? 0
            }
        );

    state.activeSkillIds =
        result.active;

    state.inactiveSkillIds =
        result.inactive;
}

// =======================================
// ベース装備枠数の取得
// =======================================

function getBaseEquipmentSlots(level, hasTalent)
{
    const table =
        hasTalent
            ? SLOT_LEVEL_TALENT
            : SLOT_LEVEL_NORMAL;

    if(
        !Number.isInteger(level) ||
        level < 1
    )
    {
        return null;
    }

    let slots = 0;

    table.forEach(
        (requiredLevel, index) =>
        {
            if(level >= requiredLevel)
            {
                slots = index + 1;
            }
        }
    );

    return slots;
}
// =======================================
// 現在装備枠数の表示
// =======================================

function updateEquipmentSlotDisplay()
{
    const display =
        document.getElementById(
            "equipmentSlotDisplay"
        );

    if(!display)
    {
        return;
    }

    const slots =
        state.equipmentSlots;

    display.textContent =
        slots === null ||
        slots === undefined
            ? "－"
            : slots;

    // マイナスなら赤色
    display.classList.toggle(
        "equipment-slots-negative",
        typeof slots === "number" &&
        slots < 0
    );
}
// =======================================
// 通常装備の初期データ
// =======================================

function createEmptyEquipment()
{
    return {
        pandora: false,
        superRareId: null,
        title: "(無称号)",
        itemId: null,
        gemId: null
    };
}
// =======================================
// 有効な通常装備枠数
// =======================================

function getActiveEquipmentSlotCount()
{
    const slots =
        Number(state.equipmentSlots);

    if(!Number.isFinite(slots))
    {
        return 0;
    }

    return Math.max(
        0,
        Math.min(
            60,
            Math.floor(slots)
        )
    );
}
// =======================================
// 装備ドラッグ：スクロール対象を取得
// =======================================

function getEquipmentDragScrollTarget(area)
{
    // 分割表示では入力パネルをスクロール
    const inputPanel = area.closest(
        ".view-panel"
    );

    if(
        inputPanel &&
        inputPanel.scrollHeight >
            inputPanel.clientHeight &&
        getComputedStyle(inputPanel).overflowY !== "visible"
    )
    {
        return inputPanel;
    }

    // 通常表示ではページ全体
    return document.scrollingElement ||
        document.documentElement;
}
// =======================================
// 通常装備：ドラッグ並べ替え
// =======================================

function initializeEquipmentDrag(handle, row, area)
{
    handle.addEventListener("pointerdown", event =>
    {
        if(
            !event.isPrimary ||
            (event.pointerType === "mouse" && event.button !== 0)
        )
        {
            return;
        }

        event.preventDefault();

        const rows = [
            ...area.querySelectorAll(".normal-equipment-row")
        ];

        const from = rows.indexOf(row);

        if(from < 0)
        {
            return;
        }

const pointerId = event.pointerId;
const startY = event.clientY;

// 自動スクロール対象
const scrollTarget =
    getEquipmentDragScrollTarget(area);

// 開始時のスクロール位置
const startScrollTop =
    scrollTarget.scrollTop;

let pointerY = startY;
let to = from;
let active = true;
let frameId = null;
        
const isPageScroll =
    scrollTarget === document.scrollingElement ||
    scrollTarget === document.documentElement;

let scrollFrameId = null;
let lastScrollTime = null;
let scrollStartTime = null;
let scrollDirection = 0;
        
const positions = rows.map(r =>
{
    const rect = r.getBoundingClientRect();

    return {
        center:
            rect.top +
            rect.height / 2 +
            startScrollTop,

        height: rect.height
    };
});
        const moveDistance =
            positions[from].height + 4;

        row.classList.add("equipment-dragging");

        handle.setPointerCapture(pointerId);
// =======================================
// ドラッグ中の自動スクロール
// =======================================

function autoScroll(timestamp)
{
    if(!active)
    {
        return;
    }

    const rect = isPageScroll
        ? {
            top: 0,
            bottom: window.innerHeight
        }
        : scrollTarget.getBoundingClientRect();

    const edgeSize = 80;

    let direction = 0;
    let intensity = 0;

    if(pointerY < rect.top + edgeSize)
    {
        direction = -1;

        intensity = Math.min(
            1,
            (rect.top + edgeSize - pointerY) /
                edgeSize
        );
    }
    else if(pointerY > rect.bottom - edgeSize)
    {
        direction = 1;

        intensity = Math.min(
            1,
            (pointerY - (rect.bottom - edgeSize)) /
                edgeSize
        );
    }

    if(direction === 0)
    {
        scrollDirection = 0;
        scrollStartTime = null;
        lastScrollTime = null;

        scrollFrameId =
            requestAnimationFrame(autoScroll);

        return;
    }

    if(scrollDirection !== direction)
    {
        scrollDirection = direction;
        scrollStartTime = timestamp;
        lastScrollTime = timestamp;
    }

    const elapsed =
        timestamp - scrollStartTime;

    const deltaTime = Math.min(
        50,
        timestamp - lastScrollTime
    );

    lastScrollTime = timestamp;

    // 端への近さと継続時間で加速
    const acceleration = Math.min(
        3,
        1 + elapsed / 1500
    );

    const speed =
        (4 + 18 * intensity) *
        acceleration;

    const scrollAmount =
        direction *
        speed *
        (deltaTime / 16.67);

    if(isPageScroll)
    {
        window.scrollBy(
            0,
            scrollAmount
        );
    }
    else
    {
        scrollTarget.scrollTop +=
            scrollAmount;
    }

    // スクロールに合わせて移動先を更新
    updateVisual();

    scrollFrameId =
        requestAnimationFrame(autoScroll);
}
        function updateVisual()
        {
            if(!active)
            {
                return;
            }

// スクロール量を含めた移動距離
const scrollDelta =
    scrollTarget.scrollTop -
    startScrollTop;

const deltaY =
    pointerY -
    startY +
    scrollDelta;

row.style.transform =
    `translateY(${deltaY}px)`;
            
            let targetIndex = 0;

            for(let i = 0; i < positions.length; i++)
            {
                if(i === from)
                {
                    continue;
                }

// 現在のスクロール位置を加算
const currentPointerY =
    pointerY +
    scrollTarget.scrollTop;

if(currentPointerY > positions[i].center)
{
    targetIndex++;
}
            }

            to = Math.max(
                0,
                Math.min(rows.length - 1, targetIndex)
            );

            rows.forEach((r, index) =>
            {
                if(index === from)
                {
                    return;
                }

                let offset = 0;

                if(from < to && index > from && index <= to)
                {
                    offset = -moveDistance;
                }
                else if(from > to && index >= to && index < from)
                {
                    offset = moveDistance;
                }

                r.style.transform = offset
                    ? `translateY(${offset}px)`
                    : "";
            });
        }

        function onMove(e)
        {
            if(e.pointerId !== pointerId || !active)
            {
                return;
            }

            pointerY = e.clientY;

            if(frameId !== null)
            {
                cancelAnimationFrame(frameId);
            }

            frameId = requestAnimationFrame(updateVisual);
        }

        function finish(e)
        {
            if(e.pointerId !== pointerId || !active)
            {
                return;
            }

            active = false;

            if(frameId !== null)
            {
                cancelAnimationFrame(frameId);
            }
// 自動スクロール停止
if(scrollFrameId !== null)
{
    cancelAnimationFrame(scrollFrameId);
    scrollFrameId = null;
}
            handle.removeEventListener("pointermove", onMove);
            handle.removeEventListener("pointerup", finish);
            handle.removeEventListener("pointercancel", cancel);

            if(handle.hasPointerCapture(pointerId))
            {
                handle.releasePointerCapture(pointerId);
            }

            rows.forEach(r =>
            {
                r.style.transform = "";
                r.classList.remove("equipment-dragging");
            });

            if(from === to)
            {
                return;
            }

            const [moved] = state.equipment.splice(from, 1);
            state.equipment.splice(to, 0, moved);

            state.selectedEquipmentIndex = null;

            updateNormalEquipmentArea();
        }

        function cancel(e)
        {
            if(e.pointerId !== pointerId || !active)
            {
                return;
            }

            active = false;

            if(frameId !== null)
            {
                cancelAnimationFrame(frameId);
            }
// 自動スクロール停止
if(scrollFrameId !== null)
{
    cancelAnimationFrame(scrollFrameId);
    scrollFrameId = null;
}
            handle.removeEventListener("pointermove", onMove);
            handle.removeEventListener("pointerup", finish);
            handle.removeEventListener("pointercancel", cancel);

            rows.forEach(r =>
            {
                r.style.transform = "";
                r.classList.remove("equipment-dragging");
            });
        }

        handle.addEventListener("pointermove", onMove);
        handle.addEventListener("pointerup", finish);
        handle.addEventListener("pointercancel", cancel);
// 自動スクロール開始
scrollFrameId =
    requestAnimationFrame(autoScroll);
    });
}
// =======================================
// パフォーマンス診断
// =======================================

const performanceDebug = {
    enabled: false,
    records: new Map()
};

function measurePerformance(name, callback)
{
    if(!performanceDebug.enabled)
    {
        return callback();
    }

    const start = performance.now();

    try
    {
        return callback();
    }
    finally
    {
        const elapsed =
            performance.now() - start;

        const record =
            performanceDebug.records.get(name) ??
            {
                count: 0,
                total: 0,
                max: 0
            };

        record.count++;
        record.total += elapsed;
        record.max = Math.max(
            record.max,
            elapsed
        );

        performanceDebug.records.set(
            name,
            record
        );
    }
}

function showPerformanceReport()
{
    const rows = [
        ...performanceDebug.records.entries()
    ].map(([name, record]) => ({
        処理名: name,
        回数: record.count,
        合計ms: Number(record.total.toFixed(2)),
        平均ms: Number(
            (record.total / record.count).toFixed(2)
        ),
        最大ms: Number(record.max.toFixed(2))
    }));

    rows.sort(
        (a, b) =>
            b["合計ms"] - a["合計ms"]
    );

    console.table(rows);
}

function resetPerformanceReport()
{
    performanceDebug.records.clear();
}
// =======================================
// パフォーマンス診断：関数単位の計測
// =======================================

function recordPerformanceTime(name, elapsed)
{
    if(!performanceDebug.enabled)
    {
        return;
    }

    const record =
        performanceDebug.records.get(name) ??
        {
            count: 0,
            total: 0,
            max: 0
        };

    record.count++;
    record.total += elapsed;
    record.max = Math.max(
        record.max,
        elapsed
    );

    performanceDebug.records.set(
        name,
        record
    );
}
// =======================================
// 通常装備欄の更新
// =======================================

function updateNormalEquipmentArea(recalculate = true)
{
const performanceStart = performance.now();

try
{
if(recalculate)
{
    measurePerformance(
        "装備枠・スキル再計算",
        () => synchronizeEquipmentSkillsAndSlots()
    );
}
    const area =
        document.getElementById(
            "normalEquipmentArea"
        );
    setupEquipmentTabNavigation();
    const slotDisplay =
        document.getElementById(
            "normalEquipmentSlotCount"
        );
// =======================================
// 通常装備欄の装備枠スキルボタン
// =======================================

if(slotDisplay)
{
    const parent =
        slotDisplay.parentElement;

    if(
        parent &&
        !parent.querySelector(
            ".equipment-slot-skill-button"
        )
    )
    {
        const button =
            createSkillReverseButton(
                "装備枠",
                getEquipmentSlotSkills
            );

        button.classList.add(
            "equipment-slot-skill-button"
        );

        slotDisplay.after(button);
    }
}
    if(!area)
    {
        return;
    }

    const activeCount =
        getActiveEquipmentSlotCount();

    // 装備枠数の表示
    if(slotDisplay)
    {
        const slots =
            state.equipmentSlots;

        slotDisplay.textContent =
            slots == null
                ? "－"
                : String(slots);

        slotDisplay.classList.toggle(
            "equipment-slots-negative",
            typeof slots === "number" &&
            slots < 0
        );
    }

// 装備倍率
measurePerformance(
    "装備倍率更新",
    () => updateEquipmentMultipliers()
);
    
// アイテムステータス倍率
measurePerformance(
    "アイテム倍率更新",
    () => updateItemStatMultipliers()
);
    
// 補正後の装備能力値
measurePerformance(
    "装備能力値補正・戦闘能力値",
    () => updateCorrectedEquipmentStats()
);

const equipmentRenderStart =
    performance.now();
    
// 一覧を再生成
area.replaceChildren();

// =======================================
// 装備倍率一覧を配置
// =======================================

const multiplierArea =
    createEquipmentMultiplierArea();

area.appendChild(multiplierArea);
initializeMultiplierCollapsing();
    state.equipment.forEach(
        (equipment, index) =>
        {
const isActive =
    index < activeCount;

// 装備条件を確認
const hasItem =
    equipment.itemId != null;

const isEffective =
    hasItem &&
    isNormalEquipmentEffective(index);

const isInvalid =
    isActive &&
    hasItem &&
    !isEffective;

const row =
    document.createElement("div");

row.className =
    "normal-equipment-row";

// ===================================
// 装備枠の状態に応じた背景色
// ===================================

if(!isActive)
{
    // 無効な装備枠
    row.classList.add(
        "normal-equipment-inactive"
    );
}
else if(isInvalid)
{
    // 有効枠・装備条件NG
    row.classList.add(
        "normal-equipment-active",
        "normal-equipment-invalid"
    );
}
else if(!hasItem)
{
    // 有効枠・装備本体なし
    row.classList.add(
        "normal-equipment-empty"
    );
}
else
{
    // 有効枠・装備条件OK
    row.classList.add(
        "normal-equipment-active"
    );
}
            // 入れ替え対象として選択中
            if(
                state.selectedEquipmentIndex ===
                index
            )
            {
                row.classList.add(
                    "normal-equipment-selected"
                );
            }

            // -----------------------
            // 装備番号
            // -----------------------

            const number =
                document.createElement("span");

            number.className =
                "normal-equipment-number";

            number.textContent =
                `装備${index + 1}`;

            row.appendChild(number);

// -----------------------
// 装備選択ボタン
// -----------------------

const content =
    document.createElement("button");

content.type = "button";

content.className =
    "normal-equipment-content normal-equipment-picker";

const selectedItem =
    itemData.find(
        item =>
            String(item.id) ===
            String(equipment.itemId)
    );

content.textContent =
    selectedItem
        ? selectedItem.装備名
        : "(装備なし)";
content.classList.toggle(
    "equipment-unselected",
    !selectedItem
);

// 長い装備名は省略
content.title =
    selectedItem?.装備名 ?? "";

// 検索画面を開く
content.addEventListener(
    "click",
    event =>
    {
        openEquipmentSearch(
            index,
            event.currentTarget
        );
    }
);

row.appendChild(content);
// =======================================
// 宝石改造の選択ボタン
// =======================================

const gemButton =
    document.createElement("button");

gemButton.type = "button";

gemButton.className =
    "normal-equipment-gem";

// -----------------------
// 現在選択中の宝石
// -----------------------

const selectedGem =
    itemData.find(
        item =>
            item.大分類 === "宝石" &&
            String(item.id) ===
            String(equipment.gemId)
    );

// -----------------------
// 表示名
// -----------------------

gemButton.textContent =
    selectedGem
        ? `[${selectedGem.装備名}]`
        : "(宝石改造なし)";

gemButton.classList.toggle(
    "equipment-unselected",
    !selectedGem
);
gemButton.title =
    selectedGem?.装備名 ?? "";

// -----------------------
// 検索画面を開く
// -----------------------

gemButton.addEventListener(
    "click",
    event =>
    {
        event.stopPropagation();

        openGemSearch(
            index,
            event.currentTarget
        );
    }
);

// -----------------------
// 装備種の右側に配置
// -----------------------

row.insertBefore(
    gemButton,
    content.nextSibling
);
// =======================================
// 通常称号選択
// =======================================

const titleSelect =
    document.createElement("select");
// =======================================
// 通常称号：PC用検索入力
// =======================================

const titleSearchInput =
    document.createElement("input");

titleSearchInput.type = "text";

titleSearchInput.className =
    "normal-equipment-title-search";

titleSearchInput.placeholder =
    "称号を入力";

titleSearchInput.autocomplete = "off";

titleSearchInput.hidden = true;
            
titleSelect.className =
    "normal-equipment-title";

titleSelect.setAttribute(
    "aria-label",
    `装備${index + 1}の通常称号`
);

// -----------------------
// 選択肢を生成
// -----------------------

NORMAL_EQUIPMENT_TITLES.forEach(
    title =>
    {
        const option =
            document.createElement("option");

        option.value = title;
        option.textContent = title;

        titleSelect.appendChild(option);
    }
);

// -----------------------
// 現在の称号を反映
// -----------------------

titleSelect.value =
    equipment.title ?? "(無称号)";
titleSelect.classList.toggle(
    "equipment-unselected",
    titleSelect.value === "(無称号)"
);
// =======================================
// 通常称号：頭文字入力
// =======================================

const titleShortcuts = {
    "さ": "最低な",
    "く": "臭い",
    "め": "名工の",
    "ま": "魔性の",
    "や": "宿った",
    "で": "伝説の",
    "お": "恐ろしい",
    "こ": "壊れた",
    "む": "(無称号)"
};
// =======================================
// PC：Enterで通常称号検索を開く
// =======================================

titleSelect.addEventListener(
    "keydown",
    event =>
    {
        if(
            !shouldAutoFocusSearch() ||
            event.key !== "Enter" ||
            event.isComposing ||
            event.keyCode === 229
        )
        {
            return;
        }

        event.preventDefault();

        openNormalTitleSearch(
            index,
            titleSelect
        );
    }
);
titleSelect.addEventListener(
    "keydown",
    event =>
    {
        if(
            event.isComposing ||
            event.keyCode === 229
        )
        {
            return;
        }

        const title =
            titleShortcuts[event.key];

        if(!title)
        {
            return;
        }

        event.preventDefault();

        titleSelect.value = title;

        // 既存の変更処理を呼び出す
        titleSelect.dispatchEvent(
            new Event(
                "change",
                { bubbles: true }
            )
        );
    }
);
// -----------------------
// 称号変更時
// -----------------------

titleSelect.addEventListener(
    "change",
    event =>
    {
        state.equipment[index].title =
            event.target.value;

        // 無称号なら文字色を薄くする
        titleSelect.classList.toggle(
            "equipment-unselected",
            event.target.value === "(無称号)"
        );

        updateEquipmentCalculated();
        updateCorrectedEquipmentStats();
// 通常称号確定後は装備本体へ
restoreEquipmentControlFocus(
    index,
    ".normal-equipment-picker"
);
    }
);

// -----------------------
// 装備枠のクリック処理と分離
// -----------------------

titleSelect.addEventListener(
    "click",
    event =>
    {
        event.stopPropagation();
    }
);

// 装備枠へ追加
row.appendChild(titleSelect);

// 装備種の直前に通常称号を配置
row.insertBefore(
    titleSelect,
    content
);
// =======================================
// 超レア称号選択ボタン
// =======================================

const superRareButton =
    document.createElement("button");

superRareButton.type = "button";

superRareButton.className =
    "normal-equipment-super-rare";

// -----------------------
// 現在の超レア称号
// -----------------------

const selectedSuperRare =
    superRareData.find(
        item =>
            String(item.id) ===
            String(equipment.superRareId)
    );

superRareButton.textContent =
    selectedSuperRare
        ? selectedSuperRare.超レア
        : "(超レアなし)";
superRareButton.classList.toggle(
    "equipment-unselected",
    !selectedSuperRare
);
superRareButton.title =
    selectedSuperRare?.超レア ?? "";

// -----------------------
// 検索画面を開く
// -----------------------

superRareButton.addEventListener(
    "click",
    event =>
    {
        event.stopPropagation();

        openSuperRareSearch(
            index,
            event.currentTarget
        );
    }
);

// -----------------------
// 通常称号の左側に配置
// -----------------------

row.insertBefore(
    superRareButton,
    titleSelect
);
// =======================================
// パンドラ設定
// =======================================

// 正方形のボタン
const pandoraButton =
    document.createElement("button");

pandoraButton.type = "button";

pandoraButton.className =
    "normal-equipment-pandora";

// 初期状態を表示
function updatePandoraButton()
{
    const isOn =
        state.equipment[index].pandora === true;

    pandoraButton.textContent =
        isOn ? "†" : "";

    pandoraButton.setAttribute(
        "aria-pressed",
        String(isOn)
    );

    pandoraButton.title =
        isOn
            ? "パンドラ：ON"
            : "パンドラ：OFF";
}

// 初期表示
updatePandoraButton();

// -----------------------
// クリックでON/OFF
// -----------------------

pandoraButton.addEventListener(
    "click",
    event =>
    {
        event.stopPropagation();

        state.equipment[index].pandora =
            !state.equipment[index].pandora;

        updatePandoraButton();
        updateEquipmentCalculated();
        updateCorrectedEquipmentStats();
// 再計算後もパンドラにフォーカス
restoreEquipmentControlFocus(
    index,
    ".normal-equipment-pandora"
);
    }
);

// -----------------------
// 超レア称号の左側に配置
// -----------------------

row.insertBefore(
    pandoraButton,
    superRareButton
);

// =======================================
// 装備数ペナルティ表示
// =======================================

const penaltyDisplay =
    document.createElement("span");

penaltyDisplay.className =
    "normal-equipment-penalty";

// ペナルティ計算
const penalty =
    getEquipmentPenalty(index);

// 表示内容
penaltyDisplay.textContent =
    penalty === null
        ? ""
        : `${penalty}%`;

// =======================================
// ペナルティに応じた色分け
// =======================================

if(penalty !== null)
{
    penaltyDisplay.classList.add(
        "has-penalty",
        `penalty-${penalty}`
    );

    penaltyDisplay.title =
        `同じ装備による装備数ペナルティ：${penalty}%`;
}

// -----------------------
// パンドラの左側に配置
// -----------------------

row.insertBefore(
    penaltyDisplay,
    pandoraButton
);
// 装備条件NGの警告
if(isInvalid)
{
    const warning =
        document.createElement("span");

    warning.className =
        "normal-equipment-warning";

    warning.textContent =
        "装備条件を満たしていません";

    row.appendChild(warning);
}
// =======================================
// 装備ドラッグハンドル
// =======================================

const swapButton =
    document.createElement("button");

swapButton.type = "button";
swapButton.className = "normal-equipment-swap";

swapButton.textContent = "☰";

swapButton.title =
    `装備${index + 1}をドラッグして移動`;

swapButton.setAttribute(
    "aria-label",
    swapButton.title
);

row.insertBefore(
    swapButton,
    number
);

// ドラッグ処理を登録
initializeEquipmentDrag(
    swapButton,
    row,
    area
);
// =======================================
// 装備合計値インフォメーション
// =======================================

const infoButton =
    document.createElement("button");

infoButton.type = "button";
infoButton.className =
    "normal-equipment-info";

infoButton.textContent = "ⓘ";

infoButton.setAttribute(
    "aria-label",
    `装備${index + 1}の能力値詳細`
);

infoButton.addEventListener(
    "click",
    event =>
    {
        event.stopPropagation();

        openEquipmentDetail(
            index,
            event.currentTarget
        );
    }
);

// 各装備枠の右端
row.appendChild(infoButton);
            area.appendChild(row);
        }
    );

const equipmentRenderElapsed =
    performance.now() -
    equipmentRenderStart;

const renderRecord =
    performanceDebug.records.get(
        "装備欄DOM再生成"
    ) ?? {
        count: 0,
        total: 0,
        max: 0
    };

renderRecord.count++;
renderRecord.total +=
    equipmentRenderElapsed;

renderRecord.max = Math.max(
    renderRecord.max,
    equipmentRenderElapsed
);

performanceDebug.records.set(
    "装備欄DOM再生成",
    renderRecord
);
}
finally
{
    recordPerformanceTime(
        "装備欄全体更新",
        performance.now() - performanceStart
    );
}
    
}
// =======================================
// 装備条件の分類
// =======================================

function classifyEquipmentConditions(item)
{
    const conditions =
        Array.isArray(item.装備条件)
            ? item.装備条件
            : [];

    const result = {
        races: [],
        jobs: [],
        genders: [],
        forbidden: []
    };

    const genderNames = [
        "男",
        "女",
        "性別不明"
    ];

    const forbiddenNames = [
        "装備不可",
        "絶対装備不可",
        "アンデッドマン不可"
    ];

    conditions.forEach(
        condition =>
        {
            if(forbiddenNames.includes(condition))
            {
                result.forbidden.push(condition);
                return;
            }

            if(genderNames.includes(condition))
            {
                result.genders.push(condition);
                return;
            }

            // 職業名との照合
            const job =
                jobData.find(
                    j =>
                        j.職業名 === condition
                );

            if(job)
            {
                result.jobs.push(job.id);
                return;
            }

            // 種族名との照合
            const race =
                raceData.find(
                    r =>
                        r.種族名 === condition
                );

            if(race)
            {
                result.races.push(condition);
                return;
            }

            console.warn(
                "未分類の装備条件:",
                item.id,
                condition
            );

            result.forbidden.push(
                "未分類:" + condition
            );
        }
    );

    return result;
}
// =======================================
// 種族専用装備の特例
// =======================================

const SPECIAL_EQUIPMENT_RACES = [
    "アンデッドマン",
    "ヒューマノイド(男)",
    "ヒューマノイド(女)"
];
// =======================================
// 装備可能判定
// =======================================

function canEquipItem(item, character)
{
    if(!item || !character)
    {
        return false;
    }

    const conditions =
        classifyEquipmentConditions(item);

    // -----------------------
    // 常時装備不可
    // -----------------------

    if(
        conditions.forbidden.includes("装備不可") ||
        conditions.forbidden.includes("絶対装備不可")
    )
    {
        return false;
    }

    // 未分類条件がある場合
    if(
        conditions.forbidden.some(
            x => x.startsWith("未分類:")
        )
    )
    {
        return false;
    }

    // -----------------------
    // 種族条件
    // -----------------------

    if(conditions.races.length > 0)
    {
        const isSpecialRace =
            SPECIAL_EQUIPMENT_RACES.includes(
                character.raceName
            );

        const specialForbidden =
            conditions.forbidden.includes(
                "アンデッドマン不可"
            );

        const raceMatched =
            conditions.races.includes(
                character.raceName
            );

        if(
            !raceMatched &&
            !(isSpecialRace && !specialForbidden)
        )
        {
            return false;
        }
    }

    // -----------------------
    // 特例禁止
    // -----------------------

    if(
        SPECIAL_EQUIPMENT_RACES.includes(
            character.raceName
        ) &&
        conditions.forbidden.includes(
            "アンデッドマン不可"
        )
    )
    {
        return false;
    }

    // -----------------------
    // 性別条件
    // -----------------------

    if(conditions.genders.length > 0)
    {
        if(
            !conditions.genders.includes(
                character.gender
            )
        )
        {
            return false;
        }
    }

    // -----------------------
    // 職業条件
    // -----------------------

    if(conditions.jobs.length > 0)
    {
        const currentJobId =
            Number(character.currentJobId);

        const jobMatched =
            conditions.jobs.some(
                requiredId =>
                    currentJobId ===
                        Number(requiredId) ||
                    currentJobId ===
                        Number(requiredId) + 100
            );

        if(!jobMatched)
        {
            return false;
        }
    }

    return true;
}
// =======================================
// 保存データから装備条件判定用情報を生成
// =======================================

function getEquipmentCharacterFromData(data)
{
    if(!data || typeof data !== "object")
    {
        return null;
    }

    // ===================================
    // NPC情報
    // ===================================

    const isNPC =
        data.npc !== "" &&
        data.npc !== "ユーザーメイク";

    let npc = null;

    if(isNPC)
    {
        const versions =
            npcData.filter(
                x => x.名前 === data.npc
            );

        if(versions.length === 1)
        {
            npc = versions[0];
        }
        else
        {
            npc = versions.find(
                x =>
                    String(x.id) ===
                    String(data.npcPeriod)
            ) ?? null;
        }
    }

    // ===================================
    // 種族
    // ===================================

    const race =
        raceData.find(
            x =>
                String(x.id) ===
                String(data.race)
        );

    const raceName =
        race?.種族名 ?? null;

    // ===================================
    // 性別
    // ===================================

    let gender = isNPC
        ? npc?.性別 ?? null
        : race?.性別 ?? null;

    if(gender === "不明")
    {
        gender = "性別不明";
    }

    // ===================================
    // 現職
    // ===================================

    let currentJobId =
        data.currentJob ?? null;

    // 職業名で保存されている場合も対応
    const job =
        jobData.find(
            x =>
                String(x.id) ===
                    String(currentJobId) ||
                x.職業名 === currentJobId
        );

    if(job)
    {
        currentJobId = job.id;
    }

    return {
        raceName,
        gender,
        currentJobId
    };
}
// =======================================
// 保存データの通常装備有効判定
// =======================================

function isSavedEquipmentEffective(
    index,
    savedData,
    equipmentSlots
)
{
    if(!savedData)
    {
        return false;
    }

    return isNormalEquipmentEffectiveForContext(
        index,
        {
            equipment:
                savedData.equipment,

            equipmentSlots,

            character:
                getEquipmentCharacterFromData(
                    savedData
                )
        }
    );
}

// =======================================
// 装備条件判定用キャラクター情報
// =======================================

function getCurrentEquipmentCharacter()
{
    const fixedEquipment =
        state.fixedEquipment ?? [];

    const isNPC =
        state.npc !== "ユーザーメイク";

    // -----------------------
    // 種族
    // -----------------------

    const raceEquipment =
        fixedEquipment.find(
            item => item.type === "race"
        );

    const race =
        raceData.find(
            r =>
                String(r.id) ===
                String(raceEquipment?.id)
        );

    let raceName =
        race?.種族名 ??
        raceEquipment?.name ??
        null;

    // -----------------------
    // 性別
    // -----------------------

    let gender = null;

    if(isNPC)
    {
        // NPC名から取得
        const npc =
            npcData.find(
                n =>
                    n.名前 === state.npc
            );

        gender =
            npc?.性別 ?? null;
    }
    else
    {
        // ユーザーメイクは種族データ
        gender =
            race?.性別 ?? null;
    }

    // 表記を統一
    if(gender === "不明")
    {
        gender = "性別不明";
    }

    // -----------------------
    // 現職
    // -----------------------

    const currentJobEquipment =
        fixedEquipment.find(
            item =>
                item.type === "currentJob"
        );

    const currentJobId =
        currentJobEquipment?.id ?? null;

    // -----------------------
    // 判定用情報を返す
    // -----------------------

    return {
        raceName,
        gender,
        currentJobId
    };
}
// =======================================
// 通常装備の有効判定（計算コンテキスト対応）
// =======================================

function isNormalEquipmentEffectiveForContext(
    index,
    context
)
{
    if(!context)
    {
        return false;
    }

    const equipment =
        context.equipment;

    const slots =
        Number(context.equipmentSlots);

    const character =
        context.character;

    // ===================================
    // 有効装備枠の確認
    // ===================================

    if(
        !Array.isArray(equipment) ||
        !Number.isFinite(slots) ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= Math.max(
            0,
            Math.min(60, Math.floor(slots))
        )
    )
    {
        return false;
    }

    // ===================================
    // 装備本体の確認
    // ===================================

    const setting =
        equipment[index];

    if(
        !setting ||
        setting.itemId == null
    )
    {
        return false;
    }

    // ===================================
    // 装備データを取得
    // ===================================

    const item =
        itemData.find(
            x =>
                String(x.id) ===
                String(setting.itemId)
        );

    if(!item)
    {
        return false;
    }

    // ===================================
    // 装備条件を判定
    // ===================================

    return canEquipItem(
        item,
        character
    );
}
// =======================================
// 現在のキャラクターの通常装備有効判定
// =======================================

function isNormalEquipmentEffective(index)
{
    return isNormalEquipmentEffectiveForContext(
        index,
        {
            equipment:
                state.equipment,

            equipmentSlots:
                state.equipmentSlots,

            character:
                getCurrentEquipmentCharacter()
        }
    );
}
// =======================================
// 装備数ペナルティの独立計算
// =======================================

function getEquipmentPenaltyFromContext(
    index,
    context
)
{
    if(
        !isNormalEquipmentEffectiveForContext(
            index,
            context
        )
    )
    {
        return null;
    }

    const equipment =
        context.equipment[index];

    const targetId =
        String(equipment.itemId);

    let count = 0;

    context.equipment.forEach(
        (other, otherIndex) =>
        {
            if(
                !isNormalEquipmentEffectiveForContext(
                    otherIndex,
                    context
                )
            )
            {
                return;
            }

            if(
                String(other.itemId) === targetId
            )
            {
                count++;
            }
        }
    );

    if(count < 3)
    {
        return null;
    }

    if(count >= 12)
    {
        return 1;
    }

    return 120 - count * 10;
}

// =======================================
// 現在の装備数ペナルティ
// =======================================

function getEquipmentPenalty(index)
{
    return getEquipmentPenaltyFromContext(
        index,
        {
            equipment:
                state.equipment,

            equipmentSlots:
                state.equipmentSlots,

            character:
                getCurrentEquipmentCharacter()
        }
    );
}
// =======================================
// 装備1枠分の能力値計算
// =======================================

function calculateSingleEquipment(
    index,
    overrideEquipment = null
)
{
    const equipment =
        overrideEquipment ??
        state.equipment[index];
    // -----------------------------------
    // 装備本体が未設定なら計算しない
    // -----------------------------------

    if(
        !equipment ||
        equipment.itemId == null
    )
    {
        return null;
    }

    const item =
        itemData.find(
            x =>
                String(x.id) ===
                String(equipment.itemId)
        );

    if(!item)
    {
        return null;
    }

    // -----------------------------------
    // 宝石改造
    // -----------------------------------

    const gem =
        equipment.gemId == null
            ? null
            : itemData.find(
                x =>
                    x.大分類 === "宝石" &&
                    String(x.id) ===
                    String(equipment.gemId)
            ) ?? null;

    // -----------------------------------
    // 超レア称号
    // -----------------------------------

    const superRare =
        equipment.superRareId == null
            ? null
            : superRareData.find(
                x =>
                    String(x.id) ===
                    String(equipment.superRareId)
            ) ?? null;

    // -----------------------------------
    // 通常称号倍率
    // -----------------------------------

    const titleMultiplier =
        NORMAL_TITLE_MULTIPLIERS[
            equipment.title
        ] ?? 1;

    // -----------------------------------
    // 小手かどうか
    // -----------------------------------

    const isGlove =
        item.大分類 === "小手";

    // -----------------------------------
    // 計算結果
    // -----------------------------------

const result = {
    itemId: item.id,
    gemId: gem?.id ?? null,
    superRareId: superRare?.id ?? null,
    title: equipment.title,
    pandora: equipment.pandora === true,

    // 装備の完全名称
    displayName: getFullEquipmentName(
        equipment,
        item,
        superRare,
        gem
    ),

    battleStats: {},
    baseStats: {},
    skillIds: []
};

    // ===================================
    // 戦闘能力値
    // ===================================

    BATTLE_STATS.forEach(
        statName =>
        {
            const itemValue =
                Number(item[statName]) || 0;

            let gemValue = 0;

            if(gem)
            {
                const originalValue =
                    Number(gem[statName]) || 0;

                gemValue =
                    getGemModifiedValue(
                        statName,
                        originalValue
                    );
            }

            // ① 装備本体＋宝石
            let value =
                itemValue + gemValue;

            // 攻撃回数の特例
            const isAttackCount =
                statName === "攻撃回数";

            // 必殺率の特例
            const isCritical =
                statName === "必殺率";

            // ===================================
            // ② 通常称号
            // ===================================

            const applyTitle =
                !isCritical &&
                (
                    !isAttackCount ||
                    isGlove
                );

            if(applyTitle)
            {
                if(value > 0)
                {
                    value *= titleMultiplier;
                }
                else if(value < 0)
                {
                    value /= titleMultiplier;
                }
            }

            // ===================================
            // ③ 超レア称号
            // ===================================

            if(superRare)
            {
                const applySuperRare =
                    !isCritical &&
                    (
                        !isAttackCount ||
                        isGlove
                    );

                if(applySuperRare)
                {
                    value *= 2;
                }
            }

            // ===================================
            // ④ パンドラ
            // ===================================

            if(equipment.pandora === true)
            {
                const applyPandora =
                    !isAttackCount ||
                    isGlove;

                if(applyPandora)
                {
                    value *= 1.5;
                }
            }

// ===================================
// 保持する数値を確定
// ===================================

// 浮動小数点誤差を軽減
value =
    normalizeCalculatedNumber(value);

// 最大HPだけ小数点以下を切り捨て
if(statName === "最大HP")
{
    value = Math.floor(value);
}

// 計算結果を保持
result.battleStats[statName] =
    value;
        }
    );

    // ===================================
    // 基本能力値
    // ===================================

    BASE_STATS.forEach(
        statName =>
        {
            const itemValue =
                Number(item[statName]) || 0;

            const gemValue =
                gem
                    ? Number(gem[statName]) || 0
                    : 0;

result.baseStats[statName] =
    normalizeCalculatedNumber(
        itemValue + gemValue
    );
        }
    );

    // ===================================
    // スキル
    // ===================================

    function appendSkillIds(source)
    {
        if(!source)
        {
            return;
        }

        const skills =
            source.スキル ?? [];

        const ids =
            Array.isArray(skills)
                ? skills
                : [skills];

        ids.forEach(
            id =>
            {
                if(
                    id === null ||
                    id === undefined ||
                    id === ""
                )
                {
                    return;
                }

                result.skillIds.push(
                    Number(id)
                );
            }
        );
    }

    // 装備本体 → 超レアの順
    appendSkillIds(item);
    appendSkillIds(superRare);

    // 宝石のスキルは追加しない

    return result;
}
// =======================================
// 通常装備全体を独立計算
// =======================================

function calculateEquipmentFromContext(context)
{
    if(
        !context ||
        !Array.isArray(context.equipment)
    )
    {
        return [];
    }

    return context.equipment.map(
        (equipment, index) =>
            calculateSingleEquipment(
                index,
                equipment
            )
    );
}
// =======================================
// 魔造素材の独立計算
// =======================================

function calculateMaterialFromSettings(settings)
{
    if(
        !settings ||
        settings.materialId == null
    )
    {
        return null;
    }

    return calculateSingleEquipment(
        -1,
        {
            itemId: settings.materialId,
            superRareId: settings.superRareId,
            title: settings.title,
            gemId: settings.gemId,

            // 魔造素材にはパンドラなし
            pandora: false
        }
    );
}
// =======================================
// 現在の魔造素材計算結果を更新
// =======================================

function updateMaterialCalculated()
{
    state.materialCalculated =
        calculateMaterialFromSettings(
            state.materialEquipment
        );
}
// =======================================
// 固有装備の識別キー
// =======================================

function getFixedEquipmentKey(equipment)
{
    return [
        equipment.type,
        equipment.group ?? "",
        equipment.id
    ].join(":");
}
// =======================================
// 固有装備の能力値を独立計算
// =======================================

function calculateFixedEquipmentCalculatedFromContext(
    context
)
{
    const results = {};

    (context.fixedEquipment ?? []).forEach(
        equipment =>
        {
            let calculated = null;

            // ===================================
            // 装備・個性・魔造素材
            // ===================================

            if(equipment.type === "item")
            {
                if(equipment.group === "material")
                {
                    calculated =
                        context.materialCalculated;
                }
                else
                {
                    calculated =
                        calculateSingleEquipment(
                            -1,
                            {
                                itemId: equipment.id,
                                superRareId: null,
                                title: "(無称号)",
                                gemId: null,
                                pandora: false
                            }
                        );
                }
            }

            // ===================================
            // ゴーレム改造
            // ===================================

            else if(equipment.type === "golem")
            {
                const mod =
                    golemModData.find(
                        x =>
                            String(x.id) ===
                            String(equipment.id)
                    );

                if(mod)
                {
                    const battleStats = {};

                    BATTLE_STATS.forEach(
                        statName =>
                        {
                            battleStats[statName] =
                                Number(
                                    mod[statName]
                                ) || 0;
                        }
                    );

                    const baseStats = {};

                    BASE_STATS.forEach(
                        statName =>
                        {
                            baseStats[statName] =
                                Number(
                                    mod[statName]
                                ) || 0;
                        }
                    );

                    calculated = {
                        itemId: mod.id,

                        battleStats,
                        baseStats,

                        correctedBattleStats: {},
                        battleStatFactors: {}
                    };
                }
            }

            if(!calculated)
            {
                return;
            }

            const key =
                getFixedEquipmentKey(
                    equipment
                );

            results[key] = calculated;
        }
    );

    return results;
}
// =======================================
// 現在の固有装備の能力値を更新
// =======================================

function updateFixedEquipmentCalculated()
{
    state.fixedEquipmentCalculated =
        calculateFixedEquipmentCalculatedFromContext({
            fixedEquipment:
                state.fixedEquipment,

            materialCalculated:
                state.materialCalculated
        });
}
// =======================================
// 装備合計値の表示用数値
// =======================================

function getEquipmentDisplayValue(
    statName,
    value
)
{
    // 最大HPは保持時に切り捨て済み
    if(statName === "最大HP")
    {
        return value;
    }

    // 必殺率は浮動小数点誤差のみ補正
    if(statName === "必殺率")
    {
        return normalizeCalculatedNumber(value);
    }

    // 攻撃回数は小数第2位で五捨五超入
    if(statName === "攻撃回数")
    {
        return roundHalfDown(value, 1);
    }

    // その他は整数に五捨五超入
    return roundHalfDown(value, 0);
}
// =======================================
// 装備の完全名称を生成
// =======================================

function getFullEquipmentName(
    equipment,
    item,
    superRare,
    gem
)
{
    // 装備本体がない場合
    if(!item)
    {
        return "";
    }

    let name = "";

    // -----------------------
    // パンドラ
    // -----------------------

    if(equipment.pandora === true)
    {
        name += "†";
    }

    // -----------------------
    // 超レア称号
    // -----------------------

    if(superRare)
    {
        name += superRare.超レア;
    }

    // -----------------------
    // 通常称号
    // -----------------------

    if(
        equipment.title &&
        equipment.title !== "(無称号)" &&
        equipment.title !== "無称号"
    )
    {
        name += equipment.title;
    }

    // -----------------------
    // 装備本体
    // -----------------------

    name += item.装備名;

    // -----------------------
    // 宝石改造
    // -----------------------

    if(gem)
    {
        name += `[${gem.装備名}]`;
    }

    return name;
}
// =======================================
// 通常装備60枠分の計算結果を更新
// =======================================

function updateEquipmentCalculated()
{
    const start = performance.now();

    try
    {
        state.equipmentCalculated =
            state.equipment.map(
                (equipment, index) =>
                    calculateSingleEquipment(index)
            );
    }
    finally
    {
        recordPerformanceTime(
            "装備計算",
            performance.now() - start
        );
    }
}
// =======================================
// 装備検索用の文字列正規化
// =======================================

function normalizeEquipmentText(text)
{
    return String(text ?? "")
        .normalize("NFKC")
        .toLowerCase()
        .replace(
            /[\u30a1-\u30f6]/g,
            char =>
                String.fromCharCode(
                    char.charCodeAt(0) - 0x60
                )
        );
}
// =======================================
// OCR：ゲーム内装備名の正規化
// =======================================

function normalizeGameEquipmentText(text)
{
    let value = String(text ?? "")
        .normalize("NFKC")
        .replace(/\r\n?/g, "\n")
        .trim();

// ===================================
// 先頭のゲーム内マークを除去
// ===================================

// ★：ゲーム内の装備マーク
// †：パンドラマーク
// +：OCRがパンドラマークを誤認識した場合

value = value.replace(
    /^[★☆†+＋1\{文友]\s*/,
    ""
);
    
    // 改行・空白を除去
    value = value.replace(
        /[\s\u3000]+/g,
        ""
    );

    // ===================================
    // 装備条件を分離
    // ===================================

    const conditions = [];

    value = value.replace(
        /※[^※\[\]()（）]+/g,
        match =>
        {
            conditions.push(
                match.slice(1)
            );

            return "";
        }
    );

    // ===================================
    // 末尾のスキル一文字表記を分離
    // ===================================

    let skillNotation = null;

    const skillMatch = value.match(
        /[（(]([^（）()]*)[）)]$/
    );

    if(skillMatch)
    {
        skillNotation = skillMatch[1];

        value = value.slice(
            0,
            skillMatch.index
        );
    }

    return {
        normalizedText: value,
        conditions,
        skillNotation
    };
}
// =======================================
// OCR：パンドラマークを検出
// =======================================

function detectGameOCRPandoraMark(text)
{
    const value = String(text ?? "")
        .normalize("NFKC")
        .trim();

    // 先頭の★を除去
    const withoutStar =
        value.replace(
            /^[★☆文友]\s*/,
            ""
        );

    // パンドラマーク候補
    const match =
        withoutStar.match(
            /^[†+＋1\{]/
        );

    return {
        detected: Boolean(match),
        mark: match?.[0] ?? null
    };
}
// =======================================
// OCR：装備名をJSONデータと照合
// =======================================

function matchGameEquipmentText(text)
{
    const normalized =
        normalizeGameEquipmentText(text);

    let remaining =
        normalized.normalizedText;

    // ===================================
    // 宝石改造を分離
    // ===================================

    let gemId = null;

    const gemMatch = remaining.match(
        /\[([^\]]+)\]$/
    );

    if(gemMatch)
    {
        const gemName = gemMatch[1];

        const gems = itemData.filter(
            item =>
                item.大分類 === "宝石" &&
                normalizeEquipmentText(
                    item.装備名
                ) === normalizeEquipmentText(
                    gemName
                )
        );

        if(gems.length !== 1)
        {
            return {
                success: false,
                reason: "宝石改造を特定できません",
                candidates: gems
            };
        }

        gemId = gems[0].id;

        remaining = remaining.slice(
            0,
            gemMatch.index
        );
    }

    // ===================================
    // 超レア称号を分離
    // ===================================

    let superRareId = null;

    const superRareCandidates =
        superRareData
            .filter(
                item =>
                    remaining.startsWith(
                        item.超レア
                    )
            )
            .sort(
                (a, b) =>
                    b.超レア.length -
                    a.超レア.length
            );

    if(superRareCandidates.length > 0)
    {
        const selected =
            superRareCandidates[0];

        superRareId = selected.id;

        remaining = remaining.slice(
            selected.超レア.length
        );
    }

    // ===================================
    // 通常称号を分離
    // ===================================

    let title = "(無称号)";

    const titleCandidates =
        NORMAL_EQUIPMENT_TITLES
            .filter(
                value =>
                    value !== "(無称号)" &&
                    remaining.startsWith(value)
            )
            .sort(
                (a, b) =>
                    b.length - a.length
            );

    if(titleCandidates.length > 0)
    {
        title = titleCandidates[0];

        remaining = remaining.slice(
            title.length
        );
    }

    // ===================================
    // 装備本体を照合
    // ===================================

    const equipmentCandidates =
        itemData.filter(
            item =>
                isGameOCREquippableItem(item) &&
                normalizeEquipmentText(
                    item.装備名
                ) === normalizeEquipmentText(
                    remaining
                )
        );

    if(equipmentCandidates.length !== 1)
    {
        return {
            success: false,
            reason: "装備本体を特定できません",
            remaining,
            candidates: equipmentCandidates
        };
    }

    // ===================================
    // 解析成功
    // ===================================

    return {
        success: true,

        equipment: {
            itemId:
                equipmentCandidates[0].id,

            superRareId,

            title,

            gemId
        },

        normalizedText:
            normalized.normalizedText,

        conditions:
            normalized.conditions,

        skillNotation:
            normalized.skillNotation
    };
}
// =======================================
// OCR：称号境界の余計な1文字を検出
// =======================================

function findGameOCRTitleBoundaryCorrection(text)
{
    const normalized =
        normalizeGameEquipmentText(text);

    let remaining =
        normalized.normalizedText;

    // ===================================
    // 超レア称号を特定
    // ===================================

    const superRareCandidates =
        superRareData
            .filter(item =>
                remaining.startsWith(
                    item.超レア
                )
            )
            .sort((a, b) =>
                b.超レア.length -
                a.超レア.length
            );

    if(superRareCandidates.length === 0)
    {
        return null;
    }

    const superRare =
        superRareCandidates[0];

    remaining = remaining.slice(
        superRare.超レア.length
    );

    // ===================================
    // 通常称号が正常に一致する場合は補正しない
    // ===================================

    const normalTitles =
        NORMAL_EQUIPMENT_TITLES.filter(
            title =>
                title !== "(無称号)"
        );

    if(
        normalTitles.some(
            title =>
                remaining.startsWith(title)
        )
    )
    {
        return null;
    }

    // ===================================
    // 先頭1文字を除去して確認
    // ===================================

    if(remaining.length < 2)
    {
        return null;
    }

    const removedChar =
        remaining.charAt(0);

    const corrected =
        remaining.slice(1);

    // ===================================
    // 通常称号を検索
    // ===================================

    const title =
        normalTitles.find(
            title =>
                corrected.startsWith(title)
        );

    if(!title)
    {
        return null;
    }

    // ===================================
    // 装備本体を検索
    // ===================================

    let equipmentText =
        corrected.slice(
            title.length
        );

    // 宝石改造部分を除外
    const bracketIndex =
        equipmentText.indexOf("[");

    if(bracketIndex >= 0)
    {
        equipmentText =
            equipmentText.slice(
                0,
                bracketIndex
            );
    }

    // ===================================
    // JSON内の装備と完全一致
    // ===================================

const matches =
    itemData.filter(
        item =>
            isGameOCREquippableItem(item) &&
            normalizeEquipmentText(
                item.装備名
            ) ===
            normalizeEquipmentText(
                equipmentText
            )
    );
    
    if(matches.length !== 1)
    {
        return null;
    }

    // ===================================
    // 補正候補を返す
    // ===================================

    return {
        detected: true,

        superRareId:
            superRare.id,

        superRareName:
            superRare.超レア,

        title,

        itemId:
            matches[0].id,

        itemName:
            matches[0].装備名,

        removedChar,

        correctedText:
            superRare.超レア +
            corrected
    };
}
// =======================================
// OCR：超レア候補直後の通常称号を認識
// =======================================

function findGameOCRNormalTitleAfterSuperRare(
    text,
    superRareCandidates
)
{
    const normalized =
        normalizeGameEquipmentText(text);

    let value =
        normalized.normalizedText;

    // 宝石装備の識別子を除去
    const gemPrefix =
        findGameOCRGemEquipmentPrefix(value);

    if(gemPrefix?.detected)
    {
        value = gemPrefix.remaining;
    }

    if(
        !Array.isArray(superRareCandidates) ||
        superRareCandidates.length === 0
    )
    {
        return null;
    }

    const titles =
        NORMAL_EQUIPMENT_TITLES
            .filter(title =>
                title !== "(無称号)"
            )
            .sort((a, b) =>
                b.length - a.length
            );

    const results = [];

    for(const candidate of superRareCandidates)
    {
        const superRareName =
            normalizeEquipmentText(
                candidate.name
            );

        // 超レア候補の長さの前後1文字を調べる
        for(
            let offset = -1;
            offset <= 1;
            offset++
        )
        {
            const boundary =
                superRareName.length + offset;

            if(
                boundary < 1 ||
                boundary >= value.length
            )
            {
                continue;
            }

            const remaining =
                value.slice(boundary);

            for(const title of titles)
            {
                if(
                    remaining.startsWith(
                        normalizeEquipmentText(title)
                    )
                )
                {
                    results.push({
                        title,

                        superRareId:
                            candidate.superRareId,

                        boundary,

                        offset
                    });
                }
            }
        }
    }

    // 同じ通常称号だけが見つかった場合
    const uniqueTitles =
        [...new Set(
            results.map(result =>
                result.title
            )
        )];

    if(uniqueTitles.length !== 1)
    {
        return null;
    }

    return {
        title: uniqueTitles[0],
        candidates: results
    };
}
// =======================================
// OCR：見切れた装備名の候補検索
// =======================================

function findGameEquipmentCandidates(text)
{
    const normalized =
        normalizeGameEquipmentText(text);

    let remaining =
        normalized.normalizedText;

    // ===================================
    // 超レア称号を除去
    // ===================================

    const superRareCandidates =
        superRareData
            .filter(item =>
                remaining.startsWith(
                    item.超レア
                )
            )
            .sort(
                (a, b) =>
                    b.超レア.length -
                    a.超レア.length
            );

    let superRareId = null;

    if(superRareCandidates.length > 0)
    {
        const selected =
            superRareCandidates[0];

        superRareId = selected.id;

        remaining = remaining.slice(
            selected.超レア.length
        );
    }

    // ===================================
    // 通常称号を除去
    // ===================================

    let title = "(無称号)";

    const titleCandidates =
        NORMAL_EQUIPMENT_TITLES
            .filter(value =>
                value !== "(無称号)" &&
                remaining.startsWith(value)
            )
            .sort(
                (a, b) =>
                    b.length - a.length
            );

    if(titleCandidates.length > 0)
    {
        title = titleCandidates[0];

        remaining = remaining.slice(
            title.length
        );
    }

    // ===================================
    // 宝石改造より前を取得
    // ===================================

    const bracketIndex =
        remaining.indexOf("[");

    if(bracketIndex >= 0)
    {
        remaining = remaining.slice(
            0,
            bracketIndex
        );
    }

    // 末尾の省略記号を除去
    remaining = remaining.replace(
        /[.…]+$/,
        ""
    );

    const keyword =
        normalizeEquipmentText(remaining);

    // 短すぎる文字列は候補検索しない
    if(keyword.length < 2)
    {
        return {
            success: false,
            reason: "装備名が短すぎます",
            candidates: []
        };
    }

    // ===================================
    // JSON内の装備名と前方一致
    // ===================================

    const candidates =
        itemData
            .filter(item =>
                isGameOCREquippableItem(item) &&
                normalizeEquipmentText(
                    item.装備名
                ).startsWith(keyword)
            )
            .map(item => ({
                itemId: item.id,
                name: item.装備名
            }));

    return {
        success: candidates.length === 1,

        superRareId,
        title,

        keyword: remaining,

        candidates
    };
}
// =======================================
// OCR：宝石改造の候補検索
// =======================================

function findGameGemCandidates(text)
{
    const normalized =
        normalizeGameEquipmentText(text);

    const value =
        normalized.normalizedText;

    // ===================================
    // 宝石改造の開始位置を取得
    // ===================================

    const bracketIndex =
        value.lastIndexOf("[");

    if(bracketIndex < 0)
    {
        return {
            status: "notFound",
            keyword: "",
            candidates: []
        };
    }

    // ===================================
    // 宝石名を取り出す
    // ===================================

    let gemText =
        value.slice(bracketIndex + 1);

    // 閉じ括弧がある場合はその手前まで
    const closingIndex =
        gemText.indexOf("]");

    const isComplete =
        closingIndex >= 0;

    if(isComplete)
    {
        gemText = gemText.slice(
            0,
            closingIndex
        );
    }

    // 末尾の省略記号を除去
    gemText = gemText.replace(
        /[.…]+$/,
        ""
    );

    const keyword =
        normalizeEquipmentText(gemText);

    if(!keyword)
    {
        return {
            status: "empty",
            keyword: "",
            candidates: []
        };
    }

// ===================================
// 宝石データと照合
// ===================================

function searchGemCandidates(searchText)
{
    return itemData
        .filter(item =>
            item.大分類 === "宝石" &&
            normalizeEquipmentText(
                item.装備名
            ).startsWith(searchText)
        )
        .map(item => ({
            gemId: item.id,
            name: item.装備名
        }));
}

// まず元の文字列で検索
let candidates =
    searchGemCandidates(keyword);
let matchType = "prefix";
// 一致しなかった場合のみ、
// 末尾の数字をOCR誤認識として補正
// =======================================
// OCR：末尾数字の誤認識補正
// =======================================

if(
    candidates.length === 0 &&
    /[0-9]$/.test(keyword)
)
{
    const correctedKeyword =
        keyword.replace(/[0-9]+$/, "");

    if(correctedKeyword)
    {
        candidates =
            searchGemCandidates(
                correctedKeyword
            );

        if(candidates.length > 0)
        {
            matchType = "corrected";
        }
    }
}
// =======================================
// OCR：編集距離による類似検索
// =======================================

if(candidates.length === 0)
{
    candidates =
        findSimilarOCRGemNames(
            keyword
        );

    if(candidates.length > 0)
    {
        matchType = "similar";
    }
}
    // ===================================
    // 判定結果
    // ===================================

// =======================================
// OCR：一致方法を考慮した判定
// =======================================

let status = "notFound";

if(candidates.length === 1)
{
    const candidate = candidates[0];

    const exactMatch =
        matchType === "prefix" &&
        normalizeEquipmentText(
            candidate.name
        ) === keyword;

    status =
        exactMatch && isComplete
            ? "matched"
            : "candidate";
}
else if(candidates.length > 1)
{
    status = "ambiguous";
}
    
return {
    status,
    matchType,
    keyword: gemText,
    isComplete,
    candidates
};
}
// =======================================
// OCR：文字列の編集距離
// =======================================

function calculateOCRTextDistance(textA, textB)
{
    const a = Array.from(
        normalizeEquipmentText(textA)
    );

    const b = Array.from(
        normalizeEquipmentText(textB)
    );

    const previous =
        Array.from(
            { length: b.length + 1 },
            (_, index) => index
        );

    for(let i = 1; i <= a.length; i++)
    {
        const current = [i];

        for(let j = 1; j <= b.length; j++)
        {
            const cost =
                a[i - 1] === b[j - 1]
                    ? 0
                    : 1;

            current[j] = Math.min(
                previous[j] + 1,
                current[j - 1] + 1,
                previous[j - 1] + cost
            );
        }

        for(let j = 0; j <= b.length; j++)
        {
            previous[j] = current[j];
        }
    }

    return previous[b.length];
}
// =======================================
// OCR：類似する宝石名を検索
// =======================================

function findSimilarOCRGemNames(
    keyword,
    limit = 5
)
{
    const normalizedKeyword =
        normalizeEquipmentText(keyword)
            .trim();

    if(normalizedKeyword.length < 2)
    {
        return [];
    }

    const results = [];

    itemData.forEach(item =>
    {
        if(item.大分類 !== "宝石")
        {
            return;
        }

        const name =
            normalizeEquipmentText(
                item.装備名
            );

        // 完全一致
        if(name === normalizedKeyword)
        {
            results.push({
                gemId: item.id,
                name: item.装備名,
                distance: 0,
                matchType: "exact"
            });

            return;
        }

        // 前方一致
        if(name.startsWith(normalizedKeyword))
        {
            results.push({
                gemId: item.id,
                name: item.装備名,
                distance: 0,
                matchType: "prefix"
            });

            return;
        }

        // OCR誤認識を考慮した類似検索
        const keywordLength =
            Array.from(
                normalizedKeyword
            ).length;

        const nameChars =
            Array.from(name);

        let distance = Infinity;

        for(let extra = 0; extra <= 2; extra++)
        {
            const prefix =
                nameChars
                    .slice(
                        0,
                        keywordLength + extra
                    )
                    .join("");

            distance = Math.min(
                distance,
                calculateOCRTextDistance(
                    normalizedKeyword,
                    prefix
                )
            );
        }

        const maxDistance =
            keywordLength >= 8
                ? 2
                : 1;

        if(distance <= maxDistance)
        {
            results.push({
                gemId: item.id,
                name: item.装備名,
                distance,
                matchType: "similar"
            });
        }
    });

    const priority = {
        exact: 0,
        prefix: 1,
        similar: 2
    };

    results.sort((a, b) =>
    {
        return (
            priority[a.matchType] -
                priority[b.matchType] ||
            a.distance - b.distance ||
            a.name.length - b.name.length
        );
    });

    const safeLimit = Math.max(
        1,
        Math.min(
            20,
            Math.trunc(Number(limit) || 5)
        )
    );

    return results.slice(0, safeLimit);
}
// =======================================
// OCR：超レア称号の類似候補検索
// =======================================

function findSimilarOCRSuperRareNames(
    text,
    limit = 5
)
{
    const normalizedText =
        normalizeEquipmentText(text)
            .replace(/^[★☆†+＋1\{文友]\s*/, "")
            .trim();

    if(normalizedText.length < 2)
    {
        return [];
    }

    const results = [];

    superRareData.forEach(item =>
    {
        const name =
            normalizeEquipmentText(
                item.超レア
            );

        if(!name)
        {
            return;
        }

        // 装備文字列の先頭と比較
        const nameLength =
            Array.from(name).length;

        const textChars =
            Array.from(normalizedText);

        // 完全な超レア称号が先頭にある
        if(normalizedText.startsWith(name))
        {
            results.push({
                superRareId: item.id,
                name: item.超レア,
                distance: 0,
                matchType: "exact"
            });

            return;
        }

        // 超レア称号の一部まで読めている
        if(name.startsWith(normalizedText))
        {
            results.push({
                superRareId: item.id,
                name: item.超レア,
                distance: 0,
                matchType: "prefix"
            });

            return;
        }

        // OCR誤認識を考慮した類似検索
        let distance = Infinity;

        for(let extra = -2; extra <= 2; extra++)
        {
            const length =
                nameLength + extra;

            if(length < 2)
            {
                continue;
            }

            const prefix =
                textChars
                    .slice(0, length)
                    .join("");

            const currentDistance =
                calculateOCRTextDistance(
                    name,
                    prefix
                );

            distance = Math.min(
                distance,
                currentDistance
            );
        }

        const maxDistance =
            nameLength >= 8
                ? 2
                : 1;

        if(distance <= maxDistance)
        {
            results.push({
                superRareId: item.id,
                name: item.超レア,
                distance,
                matchType: "similar"
            });
        }
    });

    // 一致方法と編集距離で並べ替え
    const priority = {
        exact: 0,
        prefix: 1,
        similar: 2
    };

    results.sort((a, b) =>
    {
        return (
            priority[a.matchType] -
                priority[b.matchType] ||
            a.distance - b.distance ||
            b.name.length - a.name.length
        );
    });

    const safeLimit = Math.max(
        1,
        Math.min(
            20,
            Math.trunc(Number(limit) || 5)
        )
    );

    return results.slice(0, safeLimit);
}
// =======================================
// OCR：類似する装備名を検索
// =======================================

function findSimilarOCREquipmentNames(
    keyword,
    limit = 5
)
{
    const normalizedKeyword =
        normalizeEquipmentText(keyword)
            .replace(/[.…]+$/, "")
            .trim();

    if(normalizedKeyword.length < 2)
    {
        return [];
    }

    const results = [];

    itemData.forEach(item =>
    {
        if(!isGameOCREquippableItem(item))
        {
            return;
        }

        const name =
            normalizeEquipmentText(
                item.装備名
            );

        // ===================================
        // 完全一致・前方一致
        // ===================================

        if(name === normalizedKeyword)
        {
            results.push({
                itemId: item.id,
                name: item.装備名,
                distance: 0,
                matchType: "exact"
            });

            return;
        }

        if(name.startsWith(normalizedKeyword))
        {
            results.push({
                itemId: item.id,
                name: item.装備名,
                distance: 0,
                matchType: "prefix"
            });

            return;
        }

        // ===================================
        // 誤認識を考慮した類似度
        // ===================================

        const keywordLength =
            Array.from(normalizedKeyword).length;

// ===================================
// OCR：文字抜けも考慮した類似度
// ===================================

const nameChars =
    Array.from(name);

let distance = Infinity;

// 検索文字列と同じ長さの前方部分に加え、
// 1〜2文字長い部分も比較する
for(
    let extra = 0;
    extra <= 2;
    extra++
)
{
    const prefix =
        nameChars
            .slice(
                0,
                keywordLength + extra
            )
            .join("");

    const currentDistance =
        calculateOCRTextDistance(
            normalizedKeyword,
            prefix
        );

    distance = Math.min(
        distance,
        currentDistance
    );
}
        // 許容する文字の違い
        const maxDistance =
            keywordLength >= 8
                ? 2
                : 1;

        if(distance <= maxDistance)
        {
            results.push({
                itemId: item.id,
                name: item.装備名,
                distance,
                matchType: "similar"
            });
        }
    });

    // ===================================
    // 候補を並べ替え
    // ===================================

    const priority = {
        exact: 0,
        prefix: 1,
        similar: 2
    };

    results.sort((a, b) =>
    {
        const priorityDifference =
            priority[a.matchType] -
            priority[b.matchType];

        if(priorityDifference !== 0)
        {
            return priorityDifference;
        }

        return (
            a.distance - b.distance ||
            a.name.length - b.name.length
        );
    });

    const safeLimit = Math.max(
        1,
        Math.min(20, Math.trunc(Number(limit) || 5))
    );

    return results.slice(0, safeLimit);
}
// =======================================
// OCR：超レア候補を使った後続解析
// =======================================

function findGameOCRSuperRareReparseCandidates(text)
{
    const normalized =
        normalizeGameEquipmentText(text);

    const value =
        normalized.normalizedText;

    // 超レア称号の類似候補
    const rareCandidates =
        findSimilarOCRSuperRareNames(
            value,
            20
        ).filter(candidate =>
            candidate.matchType === "similar"
        );

    if(rareCandidates.length === 0)
    {
        return [];
    }

    // 通常称号
    const titles =
        NORMAL_EQUIPMENT_TITLES
            .filter(title =>
                title !== "(無称号)"
            )
            .sort((a, b) =>
                b.length - a.length
            );

    const results = [];
    const chars = Array.from(value);

    for(const rare of rareCandidates)
    {
        const rareLength =
            Array.from(
                normalizeEquipmentText(
                    rare.name
                )
            ).length;

        // OCRで文字が増減した可能性を考慮
        for(let offset = -2; offset <= 2; offset++)
        {
            const splitIndex =
                rareLength + offset;

            if(
                splitIndex < 2 ||
                splitIndex >= chars.length
            )
            {
                continue;
            }

            const remaining =
                chars.slice(splitIndex).join("");

            // 通常称号を特定
            const title =
                titles.find(title =>
                    remaining.startsWith(title)
                );

            if(!title)
            {
                continue;
            }

            let equipmentText =
                remaining.slice(title.length);

            // 宝石改造以降を分離
            const bracketIndex =
                equipmentText.indexOf("[");

            if(bracketIndex >= 0)
            {
                equipmentText =
                    equipmentText.slice(
                        0,
                        bracketIndex
                    );
            }

            if(!equipmentText)
            {
                continue;
            }

// =======================================
// 装備本体：完全一致＋編集距離1
// =======================================

const keyword =
    normalizeEquipmentText(
        equipmentText
    );

// 編集距離を計算
function getEquipmentDistance(a, b)
{
    const x = Array.from(a);
    const y = Array.from(b);

    const dp = Array.from(
        {length: y.length + 1},
        (_, i) => i
    );

    for(let i = 1; i <= x.length; i++)
    {
        let previous = dp[0];
        dp[0] = i;

        for(let j = 1; j <= y.length; j++)
        {
            const old = dp[j];

            dp[j] = Math.min(
                dp[j] + 1,
                dp[j - 1] + 1,
                previous +
                    (x[i - 1] === y[j - 1] ? 0 : 1)
            );

            previous = old;
        }
    }

    return dp[y.length];
}

const equipmentCandidates =
    itemData.filter(item =>
    {
if(!isGameOCREquippableItem(item))
{
    return false;
}
        const name =
            normalizeEquipmentText(
                item.装備名
            );

        if(!name || !keyword)
        {
            return false;
        }

        // 従来の完全一致・前方一致
        if(
            name === keyword ||
            name.startsWith(keyword)
        )
        {
            return true;
        }

        // 装備名の文字数分を比較
        const comparison =
            keyword.slice(
                0,
                name.length
            );

        if(
            comparison.length <
                Math.min(2, name.length)
        )
        {
            return false;
        }

        // 編集距離1以内
        return getEquipmentDistance(
            comparison,
            name
        ) <= 1;
    });
// 完全一致する装備だけを抽出
const exactEquipmentCandidates =
    equipmentCandidates.filter(item =>
        normalizeEquipmentText(item.装備名) ===
        normalizeEquipmentText(equipmentText)
    );

// 完全一致があれば、それだけを採用
const selectedEquipmentCandidates =
    exactEquipmentCandidates.length > 0
        ? exactEquipmentCandidates
        : equipmentCandidates;
            
            
            if(equipmentCandidates.length === 0)
            {
                continue;
            }

            // 宝石改造は既存の解析関数を利用
            const gemResult =
                findGameGemCandidates(text);

for(const equipment of selectedEquipmentCandidates)
{
    const normalizedItemName =
        normalizeEquipmentText(
            equipment.装備名
        );

    // ===================================
    // 装備本体の一致品質
    // ===================================

    let equipmentMatchType = "similar";

    if(keyword === normalizedItemName)
    {
        equipmentMatchType = "exact";
    }
    else if(
        normalizedItemName.startsWith(keyword)
    )
    {
        equipmentMatchType = "prefix";
    }

    results.push({
        superRareId:
            rare.superRareId,

        superRareName:
            rare.name,

        title,

        itemId:
            equipment.id,

        itemName:
            equipment.装備名,

        gemCandidates:
            gemResult.candidates ?? [],

        rareDistance:
            rare.distance,

        splitIndex,

        matchType:
            "superRareReparse",

        // 装備本体の一致品質
        equipmentMatchType
    });
}
        }
    }

    // 同じ組み合わせの重複を除去
    const unique = new Map();

    results.forEach(result =>
    {
        const key = JSON.stringify([
            result.superRareId,
            result.title,
            result.itemId
        ]);

        const previous = unique.get(key);

        if(
            !previous ||
            result.rareDistance <
                previous.rareDistance
        )
        {
            unique.set(key, result);
        }
    });

    return [...unique.values()]
        .sort((a, b) =>
            a.rareDistance - b.rareDistance
        )
        .slice(0, 20);
}
// =======================================
// OCR：通常称号から装備本体を再検索
// =======================================

function findGameOCRTitleEquipmentCandidates(text)
{
const normalized =
    normalizeGameEquipmentText(text);

const originalValue =
    normalized.normalizedText;

// 通常の文字列と先頭1文字を除去した文字列
const values = [
    originalValue
];

if(originalValue.length > 1)
{
    values.push(
        originalValue.slice(1)
    );
}
    
    const titles =
        NORMAL_EQUIPMENT_TITLES
            .filter(title =>
                title !== "(無称号)"
            )
            .sort((a, b) =>
                b.length - a.length
            );

    // 編集距離
    function getDistance(a, b)
    {
        const x = Array.from(a);
        const y = Array.from(b);

        const dp = Array.from(
            {length: y.length + 1},
            (_, i) => i
        );

        for(let i = 1; i <= x.length; i++)
        {
            let previous = dp[0];

            dp[0] = i;

            for(let j = 1; j <= y.length; j++)
            {
                const old = dp[j];

                dp[j] = Math.min(
                    dp[j] + 1,
                    dp[j - 1] + 1,
                    previous +
                        (x[i - 1] === y[j - 1] ? 0 : 1)
                );

                previous = old;
            }
        }

        return dp[y.length];
    }

for(const value of values)
{
 for(const title of titles)
    {
        const normalizedTitle =
            normalizeEquipmentText(title);

        if(
            !value.startsWith(
                normalizedTitle
            )
        )
        {
            continue;
        }

        let remaining =
            value.slice(
                normalizedTitle.length
            );
// =======================================
// OCR：通常称号と装備本体の境界補正
// =======================================

// 元の文字列と、先頭1文字を除去した文字列
const equipmentTexts = [
    {
        text: remaining,
        removedChar: null
    }
];

if(remaining.length > 1)
{
    equipmentTexts.push({
        text: remaining.slice(1),
        removedChar: remaining.charAt(0)
    });
}
        // 宝石改造部分を除外
        const bracketIndex =
            remaining.indexOf("[");

        if(bracketIndex >= 0)
        {
            remaining =
                remaining.slice(
                    0,
                    bracketIndex
                );
        }

        if(!remaining)
        {
            continue;
        }

const candidates = [];

for(const equipmentText of equipmentTexts)
{
    const keyword =
        equipmentText.text;

    for(const item of itemData)
    {
if(!isGameOCREquippableItem(item))
{
    continue;
}
        const itemName =
            normalizeEquipmentText(
                item.装備名
            );

        const comparison =
            keyword.slice(
                0,
                itemName.length
            );

        if(
            comparison.length <
                Math.min(2, itemName.length)
        )
        {
            continue;
        }

        const distance =
            getDistance(
                comparison,
                itemName
            );

        if(distance <= 1)
        {
            candidates.push({
                id: item.id,
                name: item.装備名,
                distance,

                removedChar:
                    equipmentText.removedChar,

                matchType:
                    equipmentText.removedChar
                        ? "boundaryCorrection"
                        : distance === 0
                            ? "exact"
                            : "similar"
            });
        }
    }
}

// =======================================
// OCR：装備候補の優先順位を整理
// =======================================

// 同じ装備IDは最良候補だけ残す
const unique = new Map();

for(const candidate of candidates)
{
    const previous =
        unique.get(candidate.id);

    if(
        !previous ||
        candidate.distance <
            previous.distance ||
        (
            candidate.distance ===
                previous.distance &&
            previous.removedChar != null &&
            candidate.removedChar == null
        )
    )
    {
        unique.set(
            candidate.id,
            candidate
        );
    }
}

let uniqueCandidates =
    [...unique.values()];

// 完全一致候補を取得
const exactCandidates =
    uniqueCandidates.filter(
        candidate =>
            candidate.distance === 0 &&
            candidate.removedChar == null
    );

// 補正なしの完全一致があれば、それだけ採用
if(exactCandidates.length > 0)
{
    uniqueCandidates =
        exactCandidates;
}

// 候補を並べ替え
uniqueCandidates.sort((a, b) =>
{
    const aCorrection =
        a.removedChar == null ? 0 : 1;

    const bCorrection =
        b.removedChar == null ? 0 : 1;

    return (
        a.distance - b.distance ||
        aCorrection - bCorrection
    );
});
        
if(uniqueCandidates.length > 0)
{
    return {
        title,

        equipmentCandidates:
            uniqueCandidates.slice(0, 20),

        matchType:
            "titleEquipmentReparse"
    };
}
    }
}
    return null;
}
// =======================================
// OCR：宝石改造の境界補正候補
// =======================================

function findGameOCRGemBoundaryCandidates(text)
{
    const normalized =
        normalizeGameEquipmentText(text);

    const value =
        normalized.normalizedText;

    const bracketIndex =
        value.indexOf("[");

    if(bracketIndex < 0)
    {
        return [];
    }

    const afterBracket =
        value.slice(bracketIndex + 1);

    if(afterBracket.length < 2)
    {
        return [];
    }

    // 宝石改造の閉じ括弧以降を除外
    const closeIndex =
        afterBracket.indexOf("]");

    const gemText =
        closeIndex >= 0
            ? afterBracket.slice(0, closeIndex)
            : afterBracket;

    if(gemText.length < 2)
    {
        return [];
    }
// =======================================
// OCR：正常な宝石名の完全一致を優先
// =======================================

const normalizedGemText =
    normalizeEquipmentText(
        gemText
    );

const hasExactGem =
    itemData.some(item =>
        item.大分類 === "宝石" &&
        item.装備名 &&
        normalizeEquipmentText(
            item.装備名
        ) === normalizedGemText
    );

if(hasExactGem)
{
    return [];
}

    // 先頭1文字を除去して再検索
    const removedChar =
        gemText.charAt(0);

    const correctedGemText =
        gemText.slice(1);

    const correctedResult =
        findGameGemCandidates(
            `[${correctedGemText}]`
        );

// =======================================
// OCR：補正前と同じ宝石候補を除外
// =======================================

// 補正前のOCR候補
const originalResult =
    findGameGemCandidates(
        `[${gemText}]`
    );

const originalGemIds =
    new Set(
        (originalResult.candidates ?? [])
            .map(candidate =>
                String(candidate.gemId)
            )
    );

// 補正後に新しく見つかった候補だけ残す
const newCandidates =
    (correctedResult.candidates ?? [])
        .filter(candidate =>
            !originalGemIds.has(
                String(candidate.gemId)
            )
        );

return newCandidates.map(candidate => ({
    ...candidate,

    removedChar,

    correctedGemText,

    matchType:
        "gemBoundaryCorrection"
}));
}
// =======================================
// OCR：宝石括弧直前の衍字を検出
// =======================================

function findGameOCRBeforeGemBoundaryCorrection(text)
{
    const normalized =
        normalizeGameEquipmentText(text);

    const value =
        normalized.normalizedText;

    const bracketIndex =
        value.indexOf("[");

    if(bracketIndex < 0)
    {
        return null;
    }

    const beforeBracket =
        value.slice(0, bracketIndex);

    if(beforeBracket.length < 2)
    {
        return null;
    }
// =======================================
// OCR：補正前の装備名が完全一致する場合は除外
// =======================================

const titles =
    NORMAL_EQUIPMENT_TITLES
        .filter(title =>
            title !== "(無称号)"
        )
        .sort((a, b) =>
            b.length - a.length
        );

let equipmentText =
    beforeBracket;

// 通常称号を除去
for(const title of titles)
{
    const normalizedTitle =
        normalizeEquipmentText(
            title
        );

    if(
        equipmentText.startsWith(
            normalizedTitle
        )
    )
    {
        equipmentText =
            equipmentText.slice(
                normalizedTitle.length
            );

        break;
    }
}

// 装備本体がJSONに完全一致するか確認
const hasExactEquipment =
    itemData.some(item =>
        isGameOCREquippableItem(item) &&
        normalizeEquipmentText(
            item.装備名
        ) === equipmentText
    );
    
if(hasExactEquipment)
{
    return null;
}
    // 括弧直前の1文字を除去
    const removedChar =
        beforeBracket.slice(-1);

    const correctedText =
        beforeBracket.slice(0, -1);

    // 補正後の装備を解析
    const result =
        findGameOCRTitleEquipmentCandidates(
            correctedText
        );

    if(
        !result?.equipmentCandidates?.length
    )
    {
        return null;
    }

    return {
        removedChar,

        correctedText,

        title:
            result.title,

        equipmentCandidates:
            result.equipmentCandidates,

        matchType:
            "beforeGemBoundaryCorrection"
    };
}
// =======================================
// OCR：宝石装備の後続解析候補
// =======================================

function findGameOCRGemEquipmentReparseCandidates(text)
{
const normalized =
    normalizeGameEquipmentText(text);

const value =
    normalized.normalizedText;

// =======================================
// OCR：宝石識別子の補正候補を取得
// =======================================

let prefix = null;
let removedLeadingChar = null;

// ① 元の文字列を確認
const originalPrefix =
    findGameOCRGemEquipmentPrefix(value);

// ② 元の文字列が完全一致なら優先
if(
    originalPrefix?.detected &&
    originalPrefix.matchType === "exact"
)
{
    prefix = originalPrefix;
}

// ③ 先頭1文字を除去して完全一致を確認
if(!prefix && value.length > 1)
{
    const correctedPrefix =
        findGameOCRGemEquipmentPrefix(
            value.slice(1)
        );

    if(
        correctedPrefix?.detected &&
        correctedPrefix.matchType === "exact"
    )
    {
        prefix = correctedPrefix;
        removedLeadingChar = value.charAt(0);
    }
}

// ④ 元の文字列の類似一致
if(!prefix && originalPrefix?.detected)
{
    prefix = originalPrefix;
}

// ⑤ 先頭1文字除去後の類似一致
if(!prefix && value.length > 1)
{
    const correctedPrefix =
        findGameOCRGemEquipmentPrefix(
            value.slice(1)
        );

    if(correctedPrefix?.detected)
    {
        prefix = correctedPrefix;
        removedLeadingChar = value.charAt(0);
    }
}

if(!prefix?.detected)
{
    return [];
}
// =======================================
// OCR：宝石装備の宝石改造候補
// =======================================

const gemResult =
    findGameGemCandidates(
        prefix.remaining
    );

const gemCandidates =
    gemResult.candidates ?? [];

// 宝石改造が記載されているか
const hasGemModification =
    /\[[^\]]+\]$/.test(
        prefix.remaining
    );

// 候補が一意の場合だけIDを採用
const resolvedGemId =
    hasGemModification &&
    gemCandidates.length === 1
        ? gemCandidates[0].gemId
        : null;
    
    // 識別子より後ろを通常解析
    const analysis =
        analyzeGameEquipmentText(
            prefix.remaining
        );

    if(!analysis)
    {
        return [];
    }

    // 装備本体候補を取得
    const equipmentCandidates =
        analysis.equipmentCandidates ?? [];

    const results = [];

    for(const candidate of equipmentCandidates)
    {
        const item =
            itemData.find(item =>
                String(item.id) ===
                String(candidate.itemId)
            );

        // 宝石装備だけを対象にする
        if(
            item?.大分類 !== "宝石" ||
            !isGameOCREquippableItem(item)
        )
        {
            continue;
        }

        results.push({
            source: "gemEquipment",

            superRareId:
                analysis.superRareId ?? null,

            title:
                analysis.title ?? "(無称号)",

            itemId:
                item.id,

gemId:
    resolvedGemId,

// 宝石改造の候補一覧
gemCandidates,

// 宝石改造の記載があるか
hasGemModification,

// 識別子より前にあった余計な文字
removedLeadingChar,

removedChar:
    removedLeadingChar,
            
            prefixMatchType:
                prefix.matchType,

            originalPrefix:
                prefix.originalPrefix,

            equipmentMatchType:
                candidate.matchType,

            correctionType:
                "gemEquipmentReparse"
        });
    }

    return deduplicateGameOCRCorrectionCandidates(
        results
    );
}
// =======================================
// OCR：宝石装備の解析結果を通常形式へ変換
// =======================================

function convertGameOCRGemEquipmentResult(
    gemEquipment
)
{
    if(!gemEquipment?.detected)
    {
        return null;
    }

    // ===================================
    // 宝石改造を確認
    // ===================================

    let gemId = null;

    if(gemEquipment.gemModificationText)
    {
        const gemText =
            gemEquipment.gemModificationText;

        const match =
            gemText.match(/^\[([^\]]+)\]$/);

        if(match)
        {
            const gemName =
                normalizeEquipmentText(
                    match[1]
                );

            const gem =
                itemData.find(item =>
                    item.大分類 === "宝石" &&
                    normalizeEquipmentText(
                        item.装備名
                    ) === gemName
                );

            gemId =
                gem?.id ?? null;
        }
    }

    // ===================================
    // 既存の装備データ形式へ変換
    // ===================================

    return {
        pandora: false,

        superRareId:
            gemEquipment.superRareId ?? null,

        title:
            gemEquipment.title ?? "(無称号)",

        itemId:
            gemEquipment.itemId,

        gemId
    };
}
// =======================================
// OCR：宝石装備の補正候補を生成
// =======================================

function createGameOCRGemEquipmentCorrectionCandidate(
    gemEquipment,
    removedLeadingChar = null
)
{
    if(!gemEquipment?.detected)
    {
        return null;
    }

    const converted =
        convertGameOCRGemEquipmentResult(
            gemEquipment
        );

    if(!converted)
    {
        return null;
    }

    return {
        source: "gemEquipment",

        superRareId:
            converted.superRareId,

        title:
            converted.title,

        itemId:
            converted.itemId,

        gemId:
            converted.gemId,

        removedChar:
            removedLeadingChar ??
            gemEquipment.removedPrefixChar ??
            null,

        // 補正内容を区別する情報
        removedLeadingChar,

        removedPrefixChar:
            gemEquipment.removedPrefixChar ?? null,

        prefixMatchType:
            gemEquipment.prefixMatchType,

        originalPrefix:
            gemEquipment.originalPrefix ?? null,

        correctionType:
            "gemEquipmentCorrection"
    };
}
// =======================================
// OCR：装備解析の統合
// =======================================

function analyzeGameEquipmentText(text)
{
    const normalized =
        normalizeGameEquipmentText(text);

// =======================================
// OCR：宝石装備の専用解析
// =======================================

const gemOCRText =
    normalized.normalizedText;

let gemEquipment = null;
let removedLeadingChar = null;

// =======================================
// ① 元の文字列で完全一致を確認
// =======================================

const originalResult =
    analyzeGameOCRGemEquipment(
        gemOCRText
    );

if(
    originalResult?.detected &&
    originalResult.prefixMatchType === "exact"
)
{
    gemEquipment = originalResult;
}

// =======================================
// ② 先頭1文字を除去して完全一致を確認
// =======================================

if(
    !gemEquipment &&
    gemOCRText.length > 1
)
{
    const correctedText =
        gemOCRText.slice(1);

    const correctedResult =
        analyzeGameOCRGemEquipment(
            correctedText
        );

    if(
        correctedResult?.detected &&
        correctedResult.prefixMatchType === "exact"
    )
    {
        gemEquipment = correctedResult;

        removedLeadingChar =
            gemOCRText.charAt(0);
    }
}

// =======================================
// ③ 元の文字列で類似一致を確認
// =======================================

if(
    !gemEquipment &&
    originalResult?.detected
)
{
    gemEquipment = originalResult;
}

// =======================================
// ④ 先頭1文字除去後の類似一致
// =======================================

if(
    !gemEquipment &&
    gemOCRText.length > 1
)
{
    const correctedResult =
        analyzeGameOCRGemEquipment(
            gemOCRText.slice(1)
        );

    if(correctedResult?.detected)
    {
        gemEquipment = correctedResult;

        removedLeadingChar =
            gemOCRText.charAt(0);
    }
}
    
if(gemEquipment?.detected)
{
    const converted =
        convertGameOCRGemEquipmentResult(
            gemEquipment
        );

    // ===================================
    // 識別子が完全一致し、追加補正もない場合
    // ===================================

const isExactPrefix =
    gemEquipment.prefixMatchType === "exact" &&
    gemEquipment.removedPrefixChar == null &&
    removedLeadingChar == null;
    
    // 宝石改造がある場合は、その認識も確認
    const hasValidGem =
        !gemEquipment.gemModificationText ||
        converted.gemId != null;

    if(isExactPrefix && hasValidGem)
    {
        return {
            status: "matched",

            matchType: "gemEquipment",

            equipment:
                converted,

            candidates: [],

            normalized
        };
    }
// =======================================
// OCR：宝石装備の統合補正候補
// =======================================

const gemCorrectionCandidate =
    createGameOCRGemEquipmentCorrectionCandidate(
        gemEquipment,
        removedLeadingChar
    );
    // ===================================
    // 誤認識がある場合は候補として返す
    // ===================================

    return {
        status: "candidate",

        matchType:
            "gemEquipmentCorrection",

        equipment: null,

        equipmentCandidates: [
            {
                itemId:
                    gemEquipment.itemId,

                name:
                    gemEquipment.itemName,

                matchType:
                    "gemEquipment"
            }
        ],

        superRareId:
            gemEquipment.superRareId,

        title:
            gemEquipment.title,

        gemResult: {
            candidates:
                converted.gemId != null
                    ? [
                        {
                            gemId:
                                converted.gemId,

                            name:
                                itemData.find(item =>
                                    String(item.id) ===
                                    String(converted.gemId)
                                )?.装備名 ?? ""
                        }
                    ]
                    : []
        },

        gemEquipmentCorrection:
            gemEquipment,

        // 先頭1文字の補正情報
        removedLeadingChar,
correctionCandidates:
    gemCorrectionCandidate
        ? [gemCorrectionCandidate]
        : [],
        candidates: [],

        normalized
    };
}
// =======================================
// OCR：宝石装備の後続解析候補
// =======================================

const gemEquipmentReparseCandidates =
    findGameOCRGemEquipmentReparseCandidates(
        text
    );

if(gemEquipmentReparseCandidates.length > 0)
{
    return {
        status: "candidate",

        matchType:
            "gemEquipmentReparse",

        equipment: null,

        // 装備本体の候補
        equipmentCandidates:
            gemEquipmentReparseCandidates.map(
                candidate => ({
                    itemId:
                        candidate.itemId,

                    name:
                        itemData.find(item =>
                            String(item.id) ===
                            String(candidate.itemId)
                        )?.装備名 ?? "",

                    matchType:
                        candidate.equipmentMatchType
                })
            ),

        // 統合補正候補
        correctionCandidates:
            gemEquipmentReparseCandidates,

        candidates: [],

        normalized
    };
}
    
    // ===================================
    // まず完全一致を試す
    // ===================================

    const exact =
        matchGameEquipmentText(text);

    if(exact.success)
    {
        return {
            status: "matched",
            matchType: "exact",
            equipment: exact.equipment,
            candidates: [],
            normalized
        };
    }

    // ===================================
    // 装備本体の候補を検索
    // ===================================

    const equipmentResult =
        findGameEquipmentCandidates(text);

    const equipmentCandidates =
        equipmentResult.candidates ?? [];
// =======================================
// OCR：称号境界の補正候補
// =======================================

const titleBoundaryCorrection =
    findGameOCRTitleBoundaryCorrection(
        text
    );
// =======================================
// OCR：超レア候補による後続の再解析
// =======================================

const superRareReparseCandidates =
    equipmentResult.superRareId == null
        ? findGameOCRSuperRareReparseCandidates(
            text
        )
        : [];
// =======================================
// OCR：通常称号＋装備本体の再検索
// =======================================

const titleEquipmentReparse =
    findGameOCRTitleEquipmentCandidates(
        text
    );
// =======================================
// OCR：宝石改造の境界補正候補
// =======================================

const gemBoundaryCandidates =
    findGameOCRGemBoundaryCandidates(
        text
    );
// =======================================
// OCR：宝石括弧直前の境界補正
// =======================================

const beforeGemBoundaryCorrection =
    findGameOCRBeforeGemBoundaryCorrection(
        text
    );

// =======================================
// OCR：先頭1文字の補正候補
// =======================================

const leadingCharCandidates =
    findGameOCRLeadingCharCorrection(
        text
    );
// =======================================
// OCR：通常称号の類似補正候補
// =======================================

const normalTitleSimilarCandidates =
    findGameOCRSimilarNormalTitleCandidates(
        text
    );
// =======================================
// OCR：超レア称号の類似候補
// =======================================

// 既存の解析で超レア称号を特定できたか
const hasExactSuperRare =
    equipmentResult.superRareId != null;

// =======================================
// OCR：宝石識別子を除いた超レア候補検索
// =======================================

let superRareSearchText =
    normalized.normalizedText;

// 宝石装備の識別子が検出されている場合
if(
    gemEquipmentReparseCandidates.length === 0
)
{
    const gemPrefix =
        findGameOCRGemEquipmentPrefix(
            superRareSearchText
        );

    if(gemPrefix?.detected)
    {
        superRareSearchText =
            gemPrefix.remaining;
    }
}

// 完全一致できなかった場合だけ候補検索
const superRareCandidates =
    hasExactSuperRare
        ? []
        : findSimilarOCRSuperRareNames(
            superRareSearchText
        );
    
// 類似候補だけを保持
const similarSuperRareCandidates =
    superRareCandidates.filter(
        candidate =>
            candidate.matchType === "similar"
    );
// =======================================
// OCR：超レア候補直後の通常称号を取得
// =======================================

const independentNormalTitle =
    equipmentResult.title &&
    equipmentResult.title !== "(無称号)"
        ? null
        : findGameOCRNormalTitleAfterSuperRare(
            text,
            similarSuperRareCandidates
        );
    // ===================================
    // 宝石改造の候補を検索
    // ===================================

    const gemResult =
        findGameGemCandidates(text);

    // ===================================
    // 類似検索
    // ===================================

    let similarCandidates = [];

    if(equipmentCandidates.length === 0)
    {
        similarCandidates =
            findSimilarOCREquipmentNames(
                equipmentResult.keyword ?? ""
            );
    }

    // ===================================
    // 候補を統合
    // ===================================

    const candidates =
        equipmentCandidates.length > 0
            ? equipmentCandidates.map(item => ({
                ...item,
                matchType: "prefix",
                distance: 0
            }))
            : similarCandidates;

    // ===================================
    // 判定
    // ===================================

    let status = "notFound";

    if(candidates.length === 1)
    {
        status = "candidate";
    }
    else if(candidates.length > 1)
    {
        status = "ambiguous";
    }

return {
    status,

    matchType:
        candidates[0]?.matchType ?? null,

    equipment: null,

    // 従来の超レア称号判定
    superRareId:
        equipmentResult.superRareId ?? null,

    // OCR誤認識による超レア候補
    superRareCandidates:
        similarSuperRareCandidates,

title:
    equipmentResult.title &&
    equipmentResult.title !== "(無称号)"
        ? equipmentResult.title
        : independentNormalTitle?.title ??
          equipmentResult.title ??
          "(無称号)",
    
equipmentCandidates:
    candidates,

// 称号境界の補正候補
titleBoundaryCorrection,
// 超レア称号から再解析した候補
superRareReparseCandidates,
titleEquipmentReparse,
gemBoundaryCandidates,
beforeGemBoundaryCorrection,
leadingCharCandidates,
normalTitleSimilarCandidates,
correctionCandidates:
    collectGameOCRCorrectionCandidates({
        titleBoundaryCorrection,
        superRareReparseCandidates,
        titleEquipmentReparse,
        gemBoundaryCandidates,
        beforeGemBoundaryCorrection,
        leadingCharCandidates,
        normalTitleSimilarCandidates,
    }).filter(candidate =>
    {
        // 通常称号＋装備本体の再解析候補だけ対象
        if(candidate.source !== "titleEquipment")
        {
            return true;
        }

        // 独自の補正がある場合は残す
        if(
            candidate.removedChar != null ||
            candidate.gemId != null ||
            candidate.superRareId != null
        )
        {
            return true;
        }

        // 通常称号が一致しなければ残す
        if(
            candidate.title !==
            equipmentResult.title
        )
        {
            return true;
        }

        // 自動入力される装備候補と一致するか
        const alreadyExists =
            equipmentCandidates.some(item =>
                String(item.itemId) ===
                String(candidate.itemId)
            );

        // 同じ組み合わせなら除外
        return !alreadyExists;
    }),
    
gemResult,

normalized
};
}
// =======================================
// OCR：通常称号の類似補正候補
// =======================================

function findGameOCRSimilarNormalTitleCandidates(text)
{
    const value =
        normalizeGameEquipmentText(text)
            .normalizedText;

    if(!value)
    {
        return [];
    }

    const results = [];

    const titles =
        NORMAL_EQUIPMENT_TITLES.filter(
            title => title !== "(無称号)"
        );

    const chars = Array.from(value);

    for(const title of titles)
    {
        const normalizedTitle =
            normalizeEquipmentText(title);

        const titleLength =
            Array.from(normalizedTitle).length;

        for(let offset = -1; offset <= 1; offset++)
        {
            const splitIndex =
                titleLength + offset;

            if(
                splitIndex < 1 ||
                splitIndex >= chars.length
            )
            {
                continue;
            }

            const prefix =
                chars.slice(0, splitIndex).join("");

            const distance =
                calculateOCRTextDistance(
                    normalizeEquipmentText(prefix),
                    normalizedTitle
                );

            // 今回は編集距離1のみ
            if(distance !== 1)
            {
                continue;
            }

            let remaining =
                chars.slice(splitIndex).join("");

            // 宝石改造部分を除外
            const bracketIndex =
                remaining.indexOf("[");

            if(bracketIndex >= 0)
            {
                remaining =
                    remaining.slice(0, bracketIndex);
            }

            const keyword =
                normalizeEquipmentText(remaining);

            if(!keyword)
            {
                continue;
            }

            // 装備本体の完全一致を優先
            const matches =
                itemData.filter(item =>
                    isGameOCREquippableItem(item) &&
                    normalizeEquipmentText(
                        item.装備名
                    ) === keyword
                );

            for(const item of matches)
            {
                results.push({
                    source: "normalTitleSimilar",

                    superRareId: null,

                    title,

                    itemId: item.id,

                    gemId: null,

                    distance,

                    recognizedTitle: prefix,

                    matchType: "similar"
                });
            }
        }
    }

    // 同じ称号・装備の組み合わせを整理
    return deduplicateGameOCRCorrectionCandidates(
        results
    );
}
// =======================================
// OCR：通常称号の類似開始判定
// =======================================

function isGameOCRSimilarNormalTitleStart(text)
{
    const value =
        normalizeGameEquipmentText(text)
            .normalizedText;

    if(!value)
    {
        return false;
    }

    const titles =
        NORMAL_EQUIPMENT_TITLES.filter(
            title =>
                title !== "(無称号)"
        );

    // 宝石改造より前を取得
    const bracketIndex =
        value.indexOf("[");

    const equipmentText =
        bracketIndex >= 0
            ? value.slice(0, bracketIndex)
            : value;

    for(const title of titles)
    {
        const normalizedTitle =
            normalizeEquipmentText(title);

        const titleLength =
            Array.from(normalizedTitle).length;

        // 通常称号部分の1文字増減も考慮
        for(let offset = -1; offset <= 1; offset++)
        {
            const splitIndex =
                titleLength + offset;

            if(
                splitIndex < 1 ||
                splitIndex >= equipmentText.length
            )
            {
                continue;
            }

            const prefix =
                equipmentText.slice(0, splitIndex);

            const distance =
                calculateOCRTextDistance(
                    normalizeEquipmentText(prefix),
                    normalizedTitle
                );

            if(distance !== 1)
            {
                continue;
            }

            const remaining =
                normalizeEquipmentText(
                    equipmentText.slice(splitIndex)
                );

            // 後続の装備本体を確認
            const hasEquipment =
                itemData.some(item =>
                    isGameOCREquippableItem(item) &&
                    remaining.length >= 2 &&
                    (
                        remaining.startsWith(
                            normalizeEquipmentText(
                                item.装備名
                            )
                        ) ||
                        normalizeEquipmentText(
                            item.装備名
                        ).startsWith(remaining)
                    )
                );

            if(hasEquipment)
            {
                return true;
            }
        }
    }

    return false;
}
// =======================================
// OCR：通常称号＋装備本体の類似開始判定
// =======================================

function isGameOCRSimilarEquipmentStart(text)
{
    const value = normalizeEquipmentText(
        String(text ?? "")
            .normalize("NFKC")
            .replace(/\s+/g, "")
    );

    if(!value)
    {
        return false;
    }

    const titles =
        NORMAL_EQUIPMENT_TITLES
            .filter(title =>
                title !== "(無称号)"
            )
            .sort((a, b) =>
                b.length - a.length
            );

    // 装備名との編集距離を計算
    function getDistance(a, b)
    {
        const x = Array.from(a);
        const y = Array.from(b);

        const dp = Array.from(
            {length: y.length + 1},
            (_, i) => i
        );

        for(let i = 1; i <= x.length; i++)
        {
            let previous = dp[0];

            dp[0] = i;

            for(let j = 1; j <= y.length; j++)
            {
                const old = dp[j];

                dp[j] = Math.min(
                    dp[j] + 1,
                    dp[j - 1] + 1,
                    previous +
                        (x[i - 1] === y[j - 1] ? 0 : 1)
                );

                previous = old;
            }
        }

        return dp[y.length];
    }

    // 宝石改造部分を除外
    const bracketIndex =
        value.indexOf("[");

    const equipmentPart =
        bracketIndex >= 0
            ? value.slice(0, bracketIndex)
            : value;

    // 通常称号＋装備本体を検証
    for(const title of titles)
    {
        const normalizedTitle =
            normalizeEquipmentText(title);

        if(
            !equipmentPart.startsWith(
                normalizedTitle
            )
        )
        {
            continue;
        }

        const remaining =
            equipmentPart.slice(
                normalizedTitle.length
            );

        if(!remaining)
        {
            continue;
        }

        for(const item of itemData)
        {
if(!isGameOCREquippableItem(item))
{
    continue;
}
            const itemName =
                normalizeEquipmentText(
                    item.装備名
                );

            if(!itemName)
            {
                continue;
            }

            // 装備名の前方部分を比較
            const comparison =
                remaining.slice(
                    0,
                    itemName.length
                );

            if(
                comparison.length <
                    Math.min(2, itemName.length)
            )
            {
                continue;
            }

            const distance =
                getDistance(
                    comparison,
                    itemName
                );

            // 編集距離1以内なら開始候補
            if(distance <= 1)
            {
                return true;
            }
        }
    }

    return false;
}
// =======================================
// OCR：超レア称号の類似開始判定
// =======================================

function isGameOCRSimilarSuperRareStart(text)
{
    const value = String(text ?? "")
        .normalize("NFKC")
        .replace(/\s+/g, "")
        .trim();

    if(value.length < 4)
    {
        return false;
    }

    const candidates =
        findSimilarOCRSuperRareNames(
            value,
            10
        ).filter(candidate =>
            candidate.matchType === "similar"
        );

    if(candidates.length === 0)
    {
        return false;
    }

    const normalTitles =
        NORMAL_EQUIPMENT_TITLES.filter(
            title =>
                title !== "(無称号)"
        );

    // 類似候補ごとに後続の装備情報を検証
    return candidates.some(candidate =>
    {
        const rareLength =
            Array.from(
                normalizeEquipmentText(
                    candidate.name
                )
            ).length;

        const chars =
            Array.from(
                normalizeEquipmentText(
                    value
                )
            );

        // OCRで1文字増減した場合も確認
        for(let offset = -1; offset <= 1; offset++)
        {
            const splitIndex =
                rareLength + offset;

            if(
                splitIndex < 2 ||
                splitIndex >= chars.length
            )
            {
                continue;
            }

            const remaining =
                chars.slice(
                    splitIndex
                ).join("");

            for(const title of normalTitles)
            {
                const normalizedTitle =
                    normalizeEquipmentText(
                        title
                    );

                if(
                    !remaining.startsWith(
                        normalizedTitle
                    )
                )
                {
                    continue;
                }

                const equipmentText =
                    remaining.slice(
                        normalizedTitle.length
                    );

                // 装備本体の先頭部分と照合
const hasEquipment =
    itemData.some(item =>
    {
if(!isGameOCREquippableItem(item))
{
    return false;
}
        const name =
            normalizeEquipmentText(
                item.装備名
            );

        if(!name)
        {
            return false;
        }

        // 従来の完全一致・前方一致
        if(
            equipmentText.startsWith(name) ||
            name.startsWith(equipmentText)
        )
        {
            return true;
        }

        // 装備名の文字数分を比較
        const comparison =
            equipmentText.slice(
                0,
                name.length
            );

        if(
            comparison.length <
                Math.min(2, name.length)
        )
        {
            return false;
        }

        // 編集距離1以内の類似一致
        const x = Array.from(comparison);
        const y = Array.from(name);

        const dp = Array.from(
            {length: y.length + 1},
            (_, i) => i
        );

        for(let i = 1; i <= x.length; i++)
        {
            let previous = dp[0];
            dp[0] = i;

            for(let j = 1; j <= y.length; j++)
            {
                const old = dp[j];

                dp[j] = Math.min(
                    dp[j] + 1,
                    dp[j - 1] + 1,
                    previous +
                        (x[i - 1] === y[j - 1] ? 0 : 1)
                );

                previous = old;
            }
        }

        return dp[y.length] <= 1;
    });
                
                if(hasEquipment)
                {
                    return true;
                }
            }
        }

        return false;
    });
}
// =======================================
// OCR：装備開始位置の基本判定
// =======================================

function isGameOCREquipmentStartCore(text)
{
    if(!text)
    {
        return false;
    }

    // 超レア称号
    const hasSuperRare =
        superRareData.some(
            item =>
                item.超レア &&
                text.startsWith(
                    item.超レア
                )
        );

    if(hasSuperRare)
    {
        return true;
    }

    // 通常称号＋装備本体
    const normalTitles =
        NORMAL_EQUIPMENT_TITLES.filter(
            title =>
                title !== "(無称号)"
        );

    for(const title of normalTitles)
    {
        if(!text.startsWith(title))
        {
            continue;
        }

        const remaining =
            text.slice(title.length);

const hasEquipment =
    itemData.some(
        item =>
            isGameOCREquippableItem(item) &&
            (
                remaining.startsWith(
                    item.装備名
                ) ||
                item.装備名.startsWith(
                    remaining
                )
            )
    );
        
        if(hasEquipment)
        {
            return true;
        }
    }

    // 無称号の装備
return itemData.some(
    item =>
        isGameOCREquippableItem(item) &&
        (
            text.startsWith(
                item.装備名
            ) ||
            item.装備名.startsWith(
                text
            )
        )
);
}

// =======================================
// OCR：先頭1文字の衍字を補正
// =======================================

function isGameOCRStartWithCorrectedMark(line)
{
    const text = String(line ?? "")
        .normalize("NFKC")
        .replace(/\s+/g, "")
        .trim();

    if(text.length < 2)
    {
        return false;
    }

    const correctedText =
        text.slice(1);

    return isGameOCREquipmentStartCore(
        correctedText
    );
}
// =======================================
// OCR：装備の開始位置を判定
// =======================================

function isGameEquipmentTextStart(line)
{
    const text = String(line ?? "")
        .normalize("NFKC")
        .replace(/\s+/g, "")
        .replace(/^[★☆†+＋1\{文友]\s*/, "")
        .trim();

    if(!text)
    {
        return false;
    }
// =======================================
// OCR：宝石装備の開始判定
// =======================================

// まず元の文字列を確認
const gemEquipment =
    analyzeGameOCRGemEquipment(
        text
    );

if(gemEquipment?.detected)
{
    return true;
}

// 先頭に余計な1文字がある場合も確認
if(text.length > 1)
{
    const correctedGemEquipment =
        analyzeGameOCRGemEquipment(
            text.slice(1)
        );

    if(correctedGemEquipment?.detected)
    {
        return true;
    }
}
// =======================================
// OCR：宝石識別子による開始判定
// =======================================

// まず先頭の [宝石] を確認
const gemPrefix =
    findGameOCRGemEquipmentPrefix(
        text
    );

if(
    gemPrefix?.detected &&
    gemPrefix.remaining.length >= 2
)
{
    return true;
}

// 先頭1文字の衍字も確認
if(text.length > 1)
{
    const correctedPrefix =
        findGameOCRGemEquipmentPrefix(
            text.slice(1)
        );

    if(
        correctedPrefix?.detected &&
        correctedPrefix.remaining.length >= 2
    )
    {
        return true;
    }
}
    
    // まず通常の開始判定
    if(
        isGameOCREquipmentStartCore(
            text
        )
    )
    {
        return true;
    }

// 超レア称号の類似開始判定
if(
    isGameOCRSimilarSuperRareStart(
        text
    )
)
{
    return true;
}

// 通常称号＋装備本体の類似開始判定
if(
    isGameOCRSimilarEquipmentStart(
        text
    )
)
{
    return true;
}
// =======================================
// OCR：通常称号の類似開始判定
// =======================================

if(
    isGameOCRSimilarNormalTitleStart(
        text
    )
)
{
    return true;
}
// 先頭1文字の衍字を補正
return isGameOCRStartWithCorrectedMark(
    text
);
}
// =======================================
// OCR：装備本体として使用可能か判定
// =======================================

function isGameOCREquippableItem(item)
{
    if(!item)
    {
        return false;
    }

    // 文字列・配列の両方に対応
    const conditions =
        Array.isArray(item.装備条件)
            ? item.装備条件
            : [item.装備条件];

    // 装備不可条件が1つでも含まれていれば除外
    const isUnEquippable =
        conditions.some(condition =>
        {
            const text =
                String(condition ?? "").trim();

            return (
                text === "装備不可" ||
                text === "絶対装備不可"
            );
        });

    return !isUnEquippable;
}
// =======================================
// OCR：宝石装備識別子を検出
// =======================================

function findGameOCRGemEquipmentPrefix(text)
{
    const value = String(text ?? "")
        .normalize("NFKC")
        .replace(/\s+/g, "")
        .trim();

    if(!value)
    {
        return null;
    }

    const prefix = "[宝石]";

    // 完全一致
    if(value.startsWith(prefix))
    {
        return {
            detected: true,
            matchType: "exact",
            originalPrefix: prefix,
            correctedPrefix: prefix,
            distance: 0,
            remaining:
                value.slice(prefix.length)
        };
    }

    // OCR誤認識を考慮して先頭部分を比較
    const maxDistance = 1;

    const chars =
        Array.from(value);

    const prefixChars =
        Array.from(prefix);

    function getDistance(a, b)
    {
        const dp = Array.from(
            {length: b.length + 1},
            (_, i) => i
        );

        for(let i = 1; i <= a.length; i++)
        {
            let previous = dp[0];

            dp[0] = i;

            for(let j = 1; j <= b.length; j++)
            {
                const old = dp[j];

                dp[j] = Math.min(
                    dp[j] + 1,
                    dp[j - 1] + 1,
                    previous +
                        (a[i - 1] === b[j - 1] ? 0 : 1)
                );

                previous = old;
            }
        }

        return dp[b.length];
    }

    // 1文字の脱字・衍字も考慮
    for(let offset = -1; offset <= 1; offset++)
    {
        const length =
            prefixChars.length + offset;

        if(
            length < 2 ||
            length > chars.length
        )
        {
            continue;
        }

        const candidate =
            chars.slice(0, length);

        const distance =
            getDistance(
                candidate,
                prefixChars
            );

        if(distance <= maxDistance)
        {
            return {
                detected: true,
                matchType: "similar",
                originalPrefix:
                    candidate.join(""),
                correctedPrefix:
                    prefix,
                distance,
                remaining:
                    chars.slice(length).join("")
            };
        }
    }

    return null;
}
// =======================================
// OCR：宝石装備の後続文字列を解析
// =======================================

function analyzeGameOCRGemEquipment(
    text,
    allowPrefixCorrection = true
)
{
    // ===================================
    // [宝石] 識別子を検出
    // ===================================

    const prefixResult =
        findGameOCRGemEquipmentPrefix(
            text
        );

    if(!prefixResult?.detected)
    {
        return null;
    }

    let remaining =
        prefixResult.remaining;
// =======================================
// OCR：識別子直後の余計な1文字を補正
// =======================================

let removedPrefixChar = null;

// 元の文字列で正常に成立するか確認
let originalIsValid = false;

if(allowPrefixCorrection)
{
    const originalResult =
        analyzeGameOCRGemEquipment(
            "[宝石]" + remaining,
            false
        );

    originalIsValid =
        originalResult?.detected === true;
}

// 元の文字列で成立しない場合だけ補正
if(
    allowPrefixCorrection &&
    !originalIsValid &&
    remaining.length > 1
)
{
    const correctedRemaining =
        remaining.slice(1);

    const correctedResult =
        analyzeGameOCRGemEquipment(
            "[宝石]" + correctedRemaining,
            false
        );

    if(correctedResult?.detected)
    {
        removedPrefixChar =
            remaining.charAt(0);

        remaining =
            correctedRemaining;
    }
}
    // ===================================
    // 宝石改造部分を分離
    // ===================================

    let gemModificationText = null;

    const bracketIndex =
        remaining.indexOf("[");

    if(bracketIndex >= 0)
    {
        gemModificationText =
            remaining.slice(bracketIndex);

        remaining =
            remaining.slice(0, bracketIndex);
    }

    // ===================================
    // 超レア称号を検出
    // ===================================

    let superRareId = null;
    let superRareName = null;

    const superRareMatches =
        superRareData
            .filter(item =>
                item.超レア &&
                remaining.startsWith(
                    item.超レア
                )
            )
            .sort((a, b) =>
                b.超レア.length -
                a.超レア.length
            );

    if(superRareMatches.length > 0)
    {
        const rare =
            superRareMatches[0];

        superRareId =
            rare.id;

        superRareName =
            rare.超レア;

        remaining =
            remaining.slice(
                rare.超レア.length
            );
    }

    // ===================================
    // 通常称号を検出
    // ===================================

    let title = "(無称号)";

    const normalTitles =
        NORMAL_EQUIPMENT_TITLES
            .filter(value =>
                value !== "(無称号)"
            )
            .sort((a, b) =>
                b.length - a.length
            );

    for(const candidate of normalTitles)
    {
        if(
            remaining.startsWith(
                candidate
            )
        )
        {
            title =
                candidate;

            remaining =
                remaining.slice(
                    candidate.length
                );

            break;
        }
    }

    // ===================================
    // 宝石装備本体を検索
    // ===================================

    const equipment =
        itemData.find(item =>
            item.大分類 === "宝石" &&
            isGameOCREquippableItem(item) &&
            normalizeEquipmentText(
                item.装備名
            ) ===
            normalizeEquipmentText(
                remaining
            )
        );

    if(!equipment)
    {
        return null;
    }

    // ===================================
    // 結果を返す
    // ===================================

    return {
        detected: true,

        prefixMatchType:
            prefixResult.matchType,

        prefixDistance:
            prefixResult.distance,
        removedPrefixChar,
        superRareId,
        superRareName,

        title,

        itemId:
            equipment.id,

        itemName:
            equipment.装備名,

        gemModificationText,

        matchType:
            "gemEquipment"
    };
}
// =======================================
// OCR：装備分割の診断
// =======================================

function diagnoseGameOCRSplitting(text)
{
    const lines = String(text ?? "")
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map(line => line.trim())
        .filter(Boolean);

    const results = lines.map(
        (line, index) =>
        {
            const normalized =
                normalizeGameEquipmentText(
                    line
                );

            const isStart =
                isGameEquipmentTextStart(
                    line
                );

            const superRareCandidates =
                findSimilarOCRSuperRareNames(
                    line
                );

            const bestSuperRare =
                superRareCandidates[0] ?? null;

            return {
                lineNumber: index + 1,
                originalText: line,
                normalizedText:
                    normalized.normalizedText,
                isStart,
                superRareCandidate:
                    bestSuperRare?.name ?? null,
                superRareMatchType:
                    bestSuperRare?.matchType ?? null,
                superRareDistance:
                    bestSuperRare?.distance ?? null
            };
        }
    );

    return {
        lines: results,

        detectedStarts:
            results.filter(
                item => item.isStart
            ).length,

        splitResult:
            splitGameEquipmentTexts(
                text
            )
    };
}
// =======================================
// OCR：解析結果の装備候補IDを取得
// =======================================

function getGameOCREquipmentCandidateIds(analysis)
{
    const ids = new Set();

    if(analysis?.equipment?.itemId != null)
    {
        ids.add(
            String(analysis.equipment.itemId)
        );
    }

    for(
        const candidate of
        analysis?.equipmentCandidates ?? []
    )
    {
        if(candidate.itemId != null)
        {
            ids.add(
                String(candidate.itemId)
            );
        }
    }

    for(
        const candidate of
        analysis?.correctionCandidates ?? []
    )
    {
        if(candidate.itemId != null)
        {
            ids.add(
                String(candidate.itemId)
            );
        }
    }

    return ids;
}
// =======================================
// OCR：宝石改造の括弧が未完了か判定
// =======================================

function hasGameOCRUnclosedGemBracket(text)
{
    const value =
        String(text ?? "")
            .normalize("NFKC");

    const openCount =
        (value.match(/\[/g) ?? []).length;

    const closeCount =
        (value.match(/\]/g) ?? []).length;

    return openCount > closeCount;
}
// =======================================
// OCR：装備条件の途中改行を判定
// =======================================

function isGameOCRConditionContinuation(
    currentText,
    nextLine
)
{
    const current =
        String(currentText ?? "")
            .normalize("NFKC")
            .replace(/\s+/g, "");

    const next =
        String(nextLine ?? "")
            .normalize("NFKC")
            .replace(/\s+/g, "");

    if(!current || !next)
    {
        return false;
    }

    // 装備条件が存在しなければ対象外
    if(!current.includes("※"))
    {
        return false;
    }

    // 次の行が新しい装備なら連結しない
    if(isGameEquipmentTextStart(nextLine))
    {
        return false;
    }

    // ===================================
    // 次の行が装備条件を含む
    // ===================================

    if(next.includes("※"))
    {
        return true;
    }

    // ===================================
    // 装備条件の末尾が途中で切れている
    // ===================================

    const lastCondition =
        current.split("※").at(-1);

    if(
        lastCondition &&
        !lastCondition.endsWith("専用") &&
        next.includes("専用")
    )
    {
        return true;
    }

    return false;
}
// =======================================
// OCR：改行をまたぐ装備文字列の連結判定
// =======================================

function shouldGameOCRJoinEquipmentLines(
    currentText,
    nextLine
)
{
    if(!currentText || !nextLine)
    {
        return false;
    }

    const before =
        analyzeGameEquipmentText(currentText);

    const after =
        analyzeGameEquipmentText(
            currentText + nextLine
        );

// ===================================
// 未完了の宝石改造は連結を優先
// ===================================

if(hasGameOCRUnclosedGemBracket(currentText))
{
    return true;
}
// ===================================
// 装備条件の途中改行は連結する
// ===================================

if(
    isGameOCRConditionContinuation(
        currentText,
        nextLine
    )
)
{
    return true;
}
// ===================================
// 完全一致した装備は保護
// ===================================

if(before.status === "matched")
{
    return false;
}
    
    // ===================================
    // 解析状態の評価
    // ===================================

    const statusScore = {
        notFound: 0,
        ambiguous: 1,
        candidate: 2,
        matched: 3
    };

    const beforeScore =
        statusScore[before.status] ?? 0;

    const afterScore =
        statusScore[after.status] ?? 0;

    // 解析状態が改善した場合
    if(afterScore > beforeScore)
    {
        return true;
    }

    // 悪化した場合
    if(afterScore < beforeScore)
    {
        return false;
    }

// ===================================
// 同じ判定状態の場合
// ===================================

const beforeIds =
    getGameOCREquipmentCandidateIds(
        before
    );

const afterIds =
    getGameOCREquipmentCandidateIds(
        after
    );

// 候補がなければ比較できない
if(
    beforeIds.size === 0 ||
    afterIds.size === 0
)
{
    return false;
}

// 連結前の候補が連結後にも残っているか
const commonIds =
    [...beforeIds].filter(
        id => afterIds.has(id)
    );

// 共通候補がない場合は連結しない
if(commonIds.length === 0)
{
    return false;
}

// ===================================
// 候補数が減った場合
// ===================================

// 同じ候補を維持しながら候補数が減った
if(afterIds.size < beforeIds.size)
{
    return true;
}

// 候補数が同じ、または増えた場合
return false;
}
// =======================================
// OCR：装備開始と誤判定された折り返し行
// =======================================

function shouldGameOCRJoinFalseStartLine(
    currentText,
    nextLine
)
{
    if(!currentText || !nextLine)
    {
        return false;
    }

    // ===================================
    // 次の行が完全一致する装備なら保護
    // ===================================

    const nextAnalysis =
        analyzeGameEquipmentText(
            nextLine
        );

    if(nextAnalysis.status === "matched")
    {
        return false;
    }

    // ===================================
    // 連結前後を解析
    // ===================================

    const before =
        analyzeGameEquipmentText(
            currentText
        );

    const combined =
        analyzeGameEquipmentText(
            currentText + nextLine
        );

    // 連結前が完全一致なら連結しない
    if(before.status === "matched")
    {
        return false;
    }

    // 連結後に完全一致しなければ連結しない
    if(combined.status !== "matched")
    {
        return false;
    }

    // ===================================
    // 装備候補IDを比較
    // ===================================

    const beforeIds =
        getGameOCREquipmentCandidateIds(
            before
        );

    const combinedIds =
        getGameOCREquipmentCandidateIds(
            combined
        );

    if(
        beforeIds.size === 0 ||
        combinedIds.size === 0
    )
    {
        return false;
    }

    // 元の候補と一致する装備IDがあるか
    return [...beforeIds].some(
        id => combinedIds.has(id)
    );
}
// =======================================
// OCR：複数装備の文字列を分割
// =======================================

function splitGameEquipmentTexts(text)
{
    const lines = String(text ?? "")
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map(line => line.trim())
        .filter(Boolean);

    if(lines.length === 0)
    {
        return [];
    }

    const results = [];
    let current = "";

    for(const line of lines)
    {
        if(!current)
        {
            current = line;
            continue;
        }

        // ===================================
        // 新しい装備の開始判定
        // ===================================

        const isNewEquipment =
            isGameEquipmentTextStart(line);

// ===================================
// 未完了の括弧・装備条件の連結判定
// ===================================

const isContinuation =
    !isNewEquipment &&
    (
        hasGameOCRUnclosedGemBracket(current) ||
        isGameOCRConditionContinuation(
            current,
            line
        )
    );

if(isContinuation)
{
    current += line;
    continue;
}
        
// ===================================
// 装備開始と誤判定された折り返し行
// ===================================

if(
    isNewEquipment &&
    shouldGameOCRJoinFalseStartLine(
        current,
        line
    )
)
{
    current += line;
    continue;
}
        // ===================================
        // 新しい装備なら分割
        // ===================================

        if(isNewEquipment)
        {
            results.push(current);
            current = line;
            continue;
        }

        // ===================================
        // 通常の連結判定
        // ===================================

        if(
            shouldGameOCRJoinEquipmentLines(
                current,
                line
            )
        )
        {
            current += line;
        }
        else
        {
            results.push(current);
            current = line;
        }
    }

    if(current)
    {
        results.push(current);
    }

    return results;
}
// =======================================
// OCR：複数装備をまとめて解析
// =======================================

function analyzeGameEquipmentList(text)
{
    const equipmentTexts =
        splitGameEquipmentTexts(text);

    return equipmentTexts.map(
        (equipmentText, index) =>
        {
            return {
                index: index + 1,

                originalText:
                    equipmentText,

                analysis:
                    analyzeGameEquipmentText(
                        equipmentText
                    )
            };
        }
    );
}
// =======================================
// OCR：画面下部UIの開始位置を検出
// =======================================

function findGameOCRFooterStartIndex(lines)
{
    if(!Array.isArray(lines) || lines.length === 0)
    {
        return -1;
    }

    // 画面下部で出現する文字列
    const footerKeywords = [
        "物語",
        "ギルド",
        "冒険",
        "商店",
        "記録"
    ];

    // 最後の装備開始位置
    let lastEquipmentIndex = -1;

    for(let i = 0; i < lines.length; i++)
    {
        if(isGameEquipmentTextStart(lines[i]))
        {
            lastEquipmentIndex = i;
        }
    }

    if(lastEquipmentIndex < 0)
    {
        return -1;
    }

    // 最後の装備より後ろを確認
    for(
        let i = lastEquipmentIndex + 1;
        i < lines.length;
        i++
    )
    {
        const text =
            String(lines[i] ?? "")
                .normalize("NFKC")
                .replace(/\s+/g, "");

        const matchCount =
            footerKeywords.filter(
                keyword =>
                    text.includes(keyword)
            ).length;

        // メニュー項目が3種類以上あればUIと判定
        if(matchCount >= 3)
        {
            return i;
        }
    }

    return -1;
}

// =======================================
// OCR：画面下部のUI行を判定
// =======================================

function isGameOCRFooterUILine(line)
{
    const text = String(line ?? "")
        .normalize("NFKC")
        .replace(/\s+/g, "")
        .trim();

    if(!text)
    {
        return false;
    }

    // ===================================
    // 下部メニュー
    // ===================================

    const menuKeywords = [
        "物語",
        "ギルド",
        "冒険",
        "商店",
        "記録"
    ];

    const menuCount =
        menuKeywords.filter(keyword =>
            text.includes(keyword)
        ).length;

    if(menuCount >= 3)
    {
        return true;
    }

    // ===================================
    // RP・GPなどの数値表示
    // ===================================

    if(
        /RP\d{3,}/i.test(text) ||
        /GP\d{3,}/i.test(text)
    )
    {
        return true;
    }

    // ===================================
    // 日時・時刻表示
    // ===================================

    if(
        /\d{1,2}月\d{1,2}日/.test(text) ||
        /\d{1,2}:\d{2}:\d{2}/.test(text)
    )
    {
        return true;
    }

    // ===================================
    // ゲーム画面下部の倍率表示
    // ===================================

    if(
        /\d+(?:\.\d+)?倍/.test(text) &&
        (
            text.includes("記録") ||
            text.includes("速度") ||
            text.includes("Time")
        )
    )
    {
        return true;
    }

    return false;
}

// =======================================
// OCR：最後の装備とUIの間を診断
// =======================================

function diagnoseGameOCRFooterBoundary(text)
{
    const lines =
        String(text ?? "")
            .replace(/\r\n?/g, "\n")
            .split("\n")
            .map(line => line.trim())
            .filter(Boolean);

    const footerIndex =
        findGameOCRFooterStartIndex(
            lines
        );

    if(footerIndex < 0)
    {
        return {
            detected: false,
            reason: "UI開始位置が見つかりません"
        };
    }

    // 最後の装備開始位置
    let lastEquipmentIndex = -1;

    for(let i = 0; i < footerIndex; i++)
    {
        if(isGameEquipmentTextStart(lines[i]))
        {
            lastEquipmentIndex = i;
        }
    }

    if(lastEquipmentIndex < 0)
    {
        return {
            detected: false,
            reason: "最後の装備開始位置が見つかりません"
        };
    }

    const betweenLines =
        lines.slice(
            lastEquipmentIndex + 1,
            footerIndex
        );

// =======================================
// OCR：装備後方の行を分類
// =======================================

const classifiedLines =
    betweenLines.map((line, index) => ({
        index:
            lastEquipmentIndex + index + 1,

        text: line,

        isFooterUI:
            isGameOCRFooterUILine(line),

        isEquipmentStart:
            isGameEquipmentTextStart(line)
    }));

return {
    detected: true,

    lastEquipmentIndex,

    lastEquipmentLine:
        lines[lastEquipmentIndex],

    footerIndex,

    footerLine:
        lines[footerIndex],

    betweenLines,

    betweenCount:
        betweenLines.length,

    classifiedLines
};
}
// =======================================
// OCR：最後の装備と不要UI文字列の境界を判定
// =======================================

function findGameOCRSafeFooterCutIndex(text)
{
    const diagnosis =
        diagnoseGameOCRFooterBoundary(text);

    if(!diagnosis.detected)
    {
        return -1;
    }

    const {
        lastEquipmentIndex,
        lastEquipmentLine,
        betweenLines
    } = diagnosis;

    // 装備開始行の後ろに文字列がない
    if(betweenLines.length === 0)
    {
        return -1;
    }

    // 最後の装備行だけで解析
    const baseAnalysis =
        analyzeGameEquipmentText(
            lastEquipmentLine
        );

    const baseCandidates = new Set();

    if(baseAnalysis.equipment?.itemId != null)
    {
        baseCandidates.add(
            String(baseAnalysis.equipment.itemId)
        );
    }

    for(
        const candidate of
        baseAnalysis.equipmentCandidates ?? []
    )
    {
        if(candidate.itemId != null)
        {
            baseCandidates.add(
                String(candidate.itemId)
            );
        }
    }

    // 統合補正候補も確認
    for(
        const candidate of
        baseAnalysis.correctionCandidates ?? []
    )
    {
        if(candidate.itemId != null)
        {
            baseCandidates.add(
                String(candidate.itemId)
            );
        }
    }

    if(baseCandidates.size === 0)
    {
        return -1;
    }

    // 次の行を連結して解析
    const combinedAnalysis =
        analyzeGameEquipmentText(
            lastEquipmentLine + betweenLines[0]
        );

    const combinedCandidates = new Set();

    if(combinedAnalysis.equipment?.itemId != null)
    {
        combinedCandidates.add(
            String(combinedAnalysis.equipment.itemId)
        );
    }

    for(
        const candidate of
        combinedAnalysis.equipmentCandidates ?? []
    )
    {
        if(candidate.itemId != null)
        {
            combinedCandidates.add(
                String(candidate.itemId)
            );
        }
    }

    for(
        const candidate of
        combinedAnalysis.correctionCandidates ?? []
    )
    {
        if(candidate.itemId != null)
        {
            combinedCandidates.add(
                String(candidate.itemId)
            );
        }
    }

// =======================================
// OCR：連結による解析精度の低下を確認
// =======================================

// 装備行単独では完全一致している
const baseIsMatched =
    baseAnalysis.status === "matched";

// 連結後は完全一致ではなくなった
const combinedIsNotMatched =
    combinedAnalysis.status !== "matched";

// 完全一致から候補一致・未特定へ悪化した場合
if(
    baseIsMatched &&
    combinedIsNotMatched
)
{
    return lastEquipmentIndex + 1;
}

// =======================================
// OCR：従来の候補消失判定
// =======================================

// 元の候補が連結後にも残っているか
const candidateSurvives =
    [...baseCandidates].some(
        id => combinedCandidates.has(id)
    );

if(candidateSurvives)
{
    return -1;
}

// 元の候補が消えた場合
return lastEquipmentIndex + 1;
}
// =======================================
// OCR：装備セット確認画面の前処理
// =======================================

function preprocessEquipmentSetOCRText(text)
{
    const lines = String(text ?? "")
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map(line => line.trim())
        .filter(Boolean);

    if(lines.length === 0)
    {
        return {
            text: "",
            removedHeader: [],
            removedFooter: [],
            warnings: []
        };
    }

    const warnings = [];

    // ===================================
    // 装備開始位置を探す
    // ===================================

    const firstEquipmentIndex =
        lines.findIndex(
            line =>
                isGameEquipmentTextStart(line)
        );

    if(firstEquipmentIndex < 0)
    {
        return {
            text: "",
            removedHeader: [],
            removedFooter: [],
            warnings: [
                "装備の開始位置を検出できませんでした"
            ]
        };
    }

    // ===================================
    // 最初の装備より前を除外
    // ===================================

    const removedHeader =
        lines.slice(0, firstEquipmentIndex);

    const equipmentLines =
        lines.slice(firstEquipmentIndex);

    if(removedHeader.length > 0)
    {
        warnings.push(
            "装備開始位置より前の文字列を除外しました"
        );
    }

// ===================================
// 末尾の不要なボタン文字を除去
// ===================================

const removedFooter = [];

// =======================================
// OCR：画面下部の不要文字列を除外
// =======================================

// 元のOCR行から安全な切り離し位置を取得
const safeCutIndex =
    findGameOCRSafeFooterCutIndex(
        lines.join("\n")
    );

if(safeCutIndex >= 0)
{
    // safeCutIndexは元のlines基準なので、
    // equipmentLines内の位置に変換する
    const relativeCutIndex =
        safeCutIndex - firstEquipmentIndex;

    if(
        relativeCutIndex > 0 &&
        relativeCutIndex < equipmentLines.length
    )
    {
        // 切り離し位置以降を除外
        const removed =
            equipmentLines.splice(
                relativeCutIndex
            );

        removedFooter.push(
            ...removed
        );

        if(removed.length > 0)
        {
            warnings.push(
                "画面下部の不要文字列を除外しました"
            );
        }
    }
}

    
// OCRの空白を除去して判定
function compactFooterText(line)
{
    return String(line ?? "")
        .normalize("NFKC")
        .replace(/\s+/g, "");
}

// ボタン文字のOCR誤認識を許容
function isFooterLine(line)
{
    const text =
        compactFooterText(line);

    // 正常な認識
    if(
        /^(はい|いいえ)+$/.test(text)
    )
    {
        return true;
    }

    // 末尾に1文字程度の誤認識が混ざった場合
    if(
        /^(はい|いいえ){2,}.?$/.test(text)
    )
    {
        return true;
    }

    return false;
}

// ===================================
// 末尾から不要行を除外
// ===================================

while(equipmentLines.length > 0)
{
    const lastLine =
        equipmentLines[
            equipmentLines.length - 1
        ];

    if(!isFooterLine(lastLine))
    {
        break;
    }

    removedFooter.unshift(
        equipmentLines.pop()
    );
}

    if(removedFooter.length > 0)
    {
        warnings.push(
            "末尾のボタン文字を除外しました"
        );
    }

    // ===================================
    // 前処理結果
    // ===================================

    return {
        text: equipmentLines.join("\n"),
        removedHeader,
        removedFooter,
        warnings
    };
}
// =======================================
// OCR：装備セット確認画面を解析
// =======================================

function analyzeEquipmentSetOCRText(text)
{
    const preprocessed =
        preprocessEquipmentSetOCRText(text);

    const equipmentList =
        preprocessed.text
            ? analyzeGameEquipmentList(
                preprocessed.text
            )
            : [];

    return {
        equipmentList,

        count: equipmentList.length,

        removedHeader:
            preprocessed.removedHeader,

        removedFooter:
            preprocessed.removedFooter,

        warnings:
            preprocessed.warnings
    };
}
// =======================================
// OCR：画像から日本語テキストを抽出
// =======================================

let gameOCRWorker = null;
let gameOCRWorkerPromise = null;

async function getGameOCRWorker()
{
    if(gameOCRWorker)
    {
        return gameOCRWorker;
    }

    if(!gameOCRWorkerPromise)
    {
        gameOCRWorkerPromise =
            Tesseract.createWorker(
                "jpn",
                1
            ).then(worker =>
            {
                gameOCRWorker = worker;
                return worker;
            }).catch(error =>
            {
                gameOCRWorkerPromise = null;
                throw error;
            });
    }

    return gameOCRWorkerPromise;
}

async function recognizeGameScreenshot(file)
{
    if(!(file instanceof Blob))
    {
        throw new Error(
            "画像ファイルを指定してください"
        );
    }

    const worker =
        await getGameOCRWorker();

    const result =
        await worker.recognize(file);

    return result.data.text;
}
// =======================================
// OCR：確認画面の選択状態
// =======================================

let gameOCRReviewSelections = [];

// =======================================
// OCR確認：検索式の選択欄
// =======================================

function createGameOCRSearchField({
    label,
    items,
    selectedId,
    getName,
    onChange
})
{
    const area =
        document.createElement("div");

    area.className =
        "game-ocr-review-field";

    const labelElement =
        document.createElement("label");

    labelElement.textContent = label;

    const input =
        document.createElement("input");

    input.type = "text";
    input.className =
        "game-ocr-review-search";

    input.placeholder =
        `${label}を検索`;

    input.autocomplete = "off";

    const results =
        document.createElement("div");

    results.className =
        "game-ocr-review-search-results";

    const selected =
        items.find(
            item =>
                String(item.id) ===
                String(selectedId)
        );

    input.value =
        selected ? getName(selected) : "";

    let currentId =
        selected?.id ?? null;

    function updateResults()
    {
        results.replaceChildren();

        const keyword =
            normalizeEquipmentText(
                input.value
            );

        if(!keyword)
        {
            return;
        }

        const matches =
            items.filter(item =>
                normalizeEquipmentText(
                    getName(item)
                ).includes(keyword)
            ).slice(0, 20);

        matches.forEach(item =>
        {
            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "game-ocr-review-search-result";

            button.textContent =
                getName(item);

            button.addEventListener(
                "click",
                () =>
                {
                    currentId = item.id;

                    input.value =
                        getName(item);

                    results.replaceChildren();

                    onChange(currentId);
                }
            );

            results.appendChild(button);
        });
    }

    input.addEventListener(
        "input",
        () =>
        {
            currentId = null;

            onChange(null);

            updateResults();
        }
    );

    input.addEventListener(
        "keydown",
        event =>
        {
            if(
                event.isComposing ||
                event.keyCode === 229
            )
            {
                return;
            }

            if(event.key === "Escape")
            {
                results.replaceChildren();
                return;
            }

            if(event.key === "Enter")
            {
                const candidates =
                    results.querySelectorAll(
                        ".game-ocr-review-search-result"
                    );

                if(candidates.length === 1)
                {
                    event.preventDefault();
                    candidates[0].click();
                }
            }
        }
    );

    const clearButton =
        document.createElement("button");

    clearButton.type = "button";
    clearButton.textContent = "なし";

    clearButton.addEventListener(
        "click",
        () =>
        {
            currentId = null;
            input.value = "";

            results.replaceChildren();

            onChange(null);
        }
    );

    const control =
        document.createElement("div");

    control.className =
        "game-ocr-review-search-control";

    control.append(
        input,
        clearButton,
        results
    );

area.append(
    labelElement,
    control
);

// =======================================
// OCR確認：外部から候補を設定
// =======================================

area.setSelectedId = function(id)
{
    const selected =
        items.find(
            item =>
                String(item.id) ===
                String(id)
        );

    currentId =
        selected?.id ?? null;

    input.value =
        selected
            ? getName(selected)
            : "";

    results.replaceChildren();

    onChange(currentId);
};

return area;
}

// =======================================
// OCR確認：装備の確定条件
// =======================================

function validateGameOCRSelection(selection)
{
    if(!selection)
    {
        return {
            valid: false,
            message: "装備データがありません"
        };
    }

    // 装備本体
    if(selection.itemId == null)
    {
        return {
            valid: false,
            message: "装備本体を選択してください"
        };
    }

    // 登録済み装備か確認
const itemExists = itemData.some(
    item =>
        String(item.id) ===
            String(selection.itemId) &&
        isGameOCREquippableItem(item)
);
    
    if(!itemExists)
    {
        return {
            valid: false,
            message: "装備本体が見つかりません"
        };
    }

    // 超レア称号
    if(selection.superRareId != null)
    {
        const exists = superRareData.some(
            item =>
                String(item.id) ===
                String(selection.superRareId)
        );

        if(!exists)
        {
            return {
                valid: false,
                message: "超レア称号が見つかりません"
            };
        }
    }

    // 通常称号
    if(
        !NORMAL_EQUIPMENT_TITLES.includes(
            selection.title
        )
    )
    {
        return {
            valid: false,
            message: "通常称号を確認してください"
        };
    }

    // 宝石改造
    if(selection.gemId != null)
    {
        const exists = itemData.some(
            item =>
                String(item.id) ===
                String(selection.gemId) &&
                item.大分類 === "宝石"
        );

        if(!exists)
        {
            return {
                valid: false,
                message: "宝石改造が見つかりません"
            };
        }
    }

    // パンドラ
    if(typeof selection.pandora !== "boolean")
    {
        return {
            valid: false,
            message: "パンドラのON/OFFを確認してください"
        };
    }

    return {
        valid: true,
        message: "確定できます"
    };
}
// =======================================
// OCR確認：装備追加予定を作成
// =======================================

function createGameOCRImportPlan()
{
    const confirmed =
        gameOCRReviewSelections.filter(
            selection => selection.confirmed === true
        );

    const invalid =
        confirmed.filter(
            selection =>
                !validateGameOCRSelection(selection).valid
        );

    if(invalid.length > 0)
    {
        return {
            valid: false,
            message: "確定済み装備に不正な設定があります"
        };
    }

    // 装備の組み合わせを識別する
    function getKey(equipment)
    {
        return JSON.stringify([
            equipment.pandora === true,
            equipment.superRareId == null
                ? null
                : String(equipment.superRareId),
            equipment.title,
            equipment.itemId == null
                ? null
                : String(equipment.itemId),
            equipment.gemId == null
                ? null
                : String(equipment.gemId)
        ]);
    }

    // 既存装備の個数
    const existingCounts = new Map();

    state.equipment.forEach(equipment =>
    {
        if(equipment.itemId == null)
        {
            return;
        }

        const key = getKey(equipment);

        existingCounts.set(
            key,
            (existingCounts.get(key) ?? 0) + 1
        );
    });

    // OCR画像内の装備個数
    const requestedCounts = new Map();

    confirmed.forEach(selection =>
    {
        const key = getKey(selection);

        requestedCounts.set(
            key,
            (requestedCounts.get(key) ?? 0) + 1
        );
    });

    // 既存装備の個数を差し引いて追加対象を決める
    const remainingCounts = new Map();

    requestedCounts.forEach((count, key) =>
    {
        remainingCounts.set(
            key,
            Math.max(
                0,
                count - (existingCounts.get(key) ?? 0)
            )
        );
    });

    const toAdd = [];

    confirmed.forEach(selection =>
    {
        const key = getKey(selection);
        const remaining =
            remainingCounts.get(key) ?? 0;

        if(remaining <= 0)
        {
            return;
        }

toAdd.push({
    ocrIndex: selection.index,

    equipment: {
        pandora: selection.pandora,
        superRareId: selection.superRareId,
        title: selection.title,
        itemId: selection.itemId,
        gemId: selection.gemId
    }
});
        
        remainingCounts.set(
            key,
            remaining - 1
        );
    });

    // 空き枠の位置
    const emptyIndices = [];

    state.equipment.forEach((equipment, index) =>
    {
        if(equipment.itemId == null)
        {
            emptyIndices.push(index);
        }
    });

    if(toAdd.length > emptyIndices.length)
    {
        return {
            valid: false,
            message:
                `空き枠が不足しています。` +
                `追加予定${toAdd.length}件、` +
                `空き枠${emptyIndices.length}件`
        };
    }

    return {
        valid: true,
        confirmedCount: confirmed.length,
        addCount: toAdd.length,
        skippedCount:
            confirmed.length - toAdd.length,
entries: toAdd.map((entry, index) => ({
    slotIndex: emptyIndices[index],
    ocrIndex: entry.ocrIndex,
    equipment: entry.equipment
}))
    };
}
// =======================================
// OCR確認：確定済み装備を一括追加
// =======================================

function applyGameOCRImport()
{
    const plan = createGameOCRImportPlan();

    if(!plan.valid)
    {
        return {
            success: false,
            message: plan.message
        };
    }

    if(plan.confirmedCount === 0)
    {
        return {
            success: false,
            message: "確定済みの装備がありません"
        };
    }

// =======================================
// OCR確認：追加対象が0件の場合
// =======================================

if(plan.addCount === 0)
{
    gameOCRReviewSelections.forEach(selection =>
    {
        if(selection.confirmed)
        {
            selection.importStatus = "skipped";
            selection.importSlot = null;
        }
        else
        {
            selection.importStatus = "unconfirmed";
            selection.importSlot = null;
        }
    });

    return {
        success: true,
        message: "追加対象の装備はありません（重複済み）",
        addedCount: 0,
        skippedCount: plan.skippedCount,
        addedSlots: []
    };
}
    // 書き込み直前に全件検証
    const canApply = plan.entries.every(entry =>
        Number.isInteger(entry.slotIndex) &&
        entry.slotIndex >= 0 &&
        entry.slotIndex < state.equipment.length &&
        state.equipment[entry.slotIndex]?.itemId == null
    );

    if(!canApply)
    {
        return {
            success: false,
            message: "装備枠の状態が変化しました。再確認してください"
        };
    }

    // 装備を追加
    plan.entries.forEach(entry =>
    {
        state.equipment[entry.slotIndex] = {
            ...createEmptyEquipment(),
            ...entry.equipment
        };
    });
// =======================================
// OCR確認：装備ごとの追加結果
// =======================================

const addedByOCRIndex = new Map(
    plan.entries.map(entry => [
        entry.ocrIndex,
        entry.slotIndex + 1
    ])
);

gameOCRReviewSelections.forEach(selection =>
{
    if(!selection.confirmed)
    {
        selection.importStatus = "unconfirmed";
        selection.importSlot = null;
        return;
    }

    const addedSlot =
        addedByOCRIndex.get(selection.index);

    if(addedSlot !== undefined)
    {
        selection.importStatus = "added";
        selection.importSlot = addedSlot;
    }
    else
    {
        selection.importStatus = "skipped";
        selection.importSlot = null;
    }
});
    // 既存の装備更新処理を利用
    state.selectedEquipmentIndex = null;

    updateNormalEquipmentArea();

// =======================================
// OCR確認：追加結果を返す
// =======================================

const addedSlots =
    plan.entries.map(
        entry => entry.slotIndex + 1
    );

return {
    success: true,

    message:
        `${plan.addCount}件追加しました。` +
        `重複スキップ：${plan.skippedCount}件。` +
        `追加先：装備枠 ${addedSlots.join(", ")}`,

    addedCount: plan.addCount,
    skippedCount: plan.skippedCount,
    addedSlots
};
}
// =======================================
// OCR：単一候補のIDを取得
// =======================================

function getSingleOCRCandidateId(
    candidates,
    idKey
)
{
    if(
        !Array.isArray(candidates) ||
        candidates.length !== 1
    )
    {
        return null;
    }

    const id =
        candidates[0]?.[idKey];

    return id ?? null;
}
// =======================================
// OCR：統合補正候補の重複診断
// =======================================

function diagnoseGameOCRCorrectionDuplicates(
    candidates
)
{
    const groups = new Map();

    for(const candidate of candidates ?? [])
    {
        if(!candidate)
        {
            continue;
        }

        const key = JSON.stringify({
            superRareId:
                candidate.superRareId ?? null,
            title:
                candidate.title ?? null,
            itemId:
                candidate.itemId ?? null,
            gemId:
                candidate.gemId ?? null
        });

        if(!groups.has(key))
        {
            groups.set(key, []);
        }

        groups.get(key).push(candidate);
    }

    const results = [];

    for(const [key, group] of groups)
    {
        if(group.length < 2)
        {
            continue;
        }

        results.push({
            key,
            count: group.length,

            sources:
                group.map(candidate =>
                    candidate.source
                ).join(", "),

            correctionTypes:
                group.map(candidate =>
                    candidate.correctionType ?? ""
                ).join(", "),

            priorities:
                group.map(candidate =>
                    getGameOCRCorrectionPriority(
                        candidate
                    )
                ).join(", ")
        });
    }

    console.table(results);

    return results;
}
// =======================================
// OCR：統合補正候補の補正情報を診断
// =======================================

function diagnoseGameOCRCorrectionMetadata(
    candidates
)
{
    const results = [];

    for(const candidate of candidates ?? [])
    {
        if(!candidate)
        {
            continue;
        }

        const metadataFields = [
            "source",
            "correctionType",
            "matchType",
            "equipmentMatchType",
            "prefixMatchType",
            "distance",
            "rareDistance",
            "removedChar",
            "removedLastChar",
            "removedLeadingChar",
            "removedPrefixChar",
            "originalChar",
            "recognizedTitle",
            "hasGemModification"
        ];

        const presentFields =
            metadataFields.filter(field =>
                Object.prototype.hasOwnProperty.call(
                    candidate,
                    field
                )
            );

        const missingFields =
            metadataFields.filter(field =>
                !Object.prototype.hasOwnProperty.call(
                    candidate,
                    field
                )
            );

        results.push({
            source:
                candidate.source ?? "",

            correctionType:
                candidate.correctionType ?? "",

            itemId:
                candidate.itemId ?? null,

            title:
                candidate.title ?? null,

            gemId:
                candidate.gemId ?? null,

            priority:
                getGameOCRCorrectionPriority(
                    candidate
                ),

            presentFields:
                presentFields.join(", "),

            missingCount:
                missingFields.length
        });
    }

    console.table(results);

    return results;
}
// =======================================
// OCR確認：補正候補の重複除去
// =======================================

function deduplicateGameOCRCorrectionCandidates(
    candidates
)
{
    const unique = new Map();

    for(const candidate of candidates ?? [])
    {
        if(!candidate)
        {
            continue;
        }

        // 装備構成を重複判定キーにする
        const key = JSON.stringify({
            superRareId:
                candidate.superRareId ?? null,

            title:
                candidate.title ?? null,

            itemId:
                candidate.itemId ?? null,

            gemId:
                candidate.gemId ?? null
        });

        const previous =
            unique.get(key);

        if(!previous)
        {
            unique.set(
                key,
                candidate
            );

            continue;
        }

        // ===================================
        // 同じ装備構成の候補を比較
        // ===================================

        const comparison =
            compareGameOCRCorrectionCandidates(
                candidate,
                previous
            );

        // 新しい候補の方が優れている場合
        if(comparison < 0)
        {
            unique.set(
                key,
                candidate
            );
        }

        // 同等の場合は先に登録した候補を維持
    }

    return [...unique.values()];
}
// =======================================
// OCR：補正操作のコストを評価
// =======================================

function getGameOCRCorrectionCost(candidate)
{
    if(!candidate)
    {
        return 999;
    }

    let cost = 0;

    // ===================================
    // 先頭・境界文字の除去
    // ===================================

    // removedChar は他の除去情報と
    // 同じ操作を表す場合がある
    if(
        candidate.removedChar != null ||
        candidate.removedLeadingChar != null
    )
    {
        cost += 1;
    }

    // 識別子直後の文字除去
    // 先頭文字除去とは別の操作
    if(candidate.removedPrefixChar != null)
    {
        // removedChar が removedPrefixChar の
        // 別名として記録されている場合は
        // 二重計上しない
        const isSameRemoval =
            candidate.removedLeadingChar == null &&
            candidate.removedChar != null &&
            candidate.removedChar ===
                candidate.removedPrefixChar;

        if(
            candidate.removedLeadingChar != null ||
            !isSameRemoval
        )
        {
            cost += 1;
        }
    }

    // ===================================
    // 末尾文字の除去
    // ===================================

    if(candidate.removedLastChar != null)
    {
        cost += 1;
    }

    // ===================================
    // 超レア称号の置換
    // ===================================

    if(
        candidate.correctionType ===
            "superRareSubstitution" ||
        candidate.correctionType ===
            "superRareAndTrailingChar"
    )
    {
        cost += 1;
    }

    // ===================================
    // 編集距離による補正
    // ===================================

    if(Number.isFinite(candidate.distance))
    {
        cost += candidate.distance;
    }

    if(Number.isFinite(candidate.rareDistance))
    {
        cost += candidate.rareDistance;
    }

    // ===================================
    // 宝石識別子の類似補正
    // ===================================

    if(candidate.prefixMatchType === "similar")
    {
        cost += 1;
    }

    return cost;
}
// =======================================
// OCR：補正候補の一致品質を評価
// =======================================

function getGameOCRCorrectionMatchQuality(candidate)
{
    if(!candidate)
    {
        return {
            type: "unknown",
            score: 99
        };
    }

    // 装備本体の一致方法を優先
    const matchType =
        candidate.equipmentMatchType ??
        candidate.matchType ??
        null;

    // ===================================
    // 完全一致
    // ===================================

    if(matchType === "exact")
    {
        return {
            type: "exact",
            score: 0
        };
    }

    // ===================================
    // 前方一致
    // ===================================

    if(matchType === "prefix")
    {
        return {
            type: "prefix",
            score: 1
        };
    }

    // ===================================
    // 類似一致
    // ===================================

    if(matchType === "similar")
    {
        return {
            type: "similar",
            score: 2
        };
    }

    // ===================================
    // 補正専用の一致方法
    // ===================================

    return {
        type: matchType ?? "unknown",
        score: 99
    };
}
// =======================================
// OCR：統合補正候補の代表選択用比較
// =======================================

function compareGameOCRCorrectionCandidates(a, b)
{
    // ===================================
    // ① 補正コストが少ない方を優先
    // ===================================

    const costA =
        getGameOCRCorrectionCost(a);

    const costB =
        getGameOCRCorrectionCost(b);

    if(costA !== costB)
    {
        return costA - costB;
    }

    // ===================================
    // ② 装備本体の一致品質
    // ===================================

    const qualityA =
        getGameOCRCorrectionMatchQuality(a);

    const qualityB =
        getGameOCRCorrectionMatchQuality(b);

    if(qualityA.score !== qualityB.score)
    {
        return qualityA.score - qualityB.score;
    }

    // ===================================
    // ③ 現在の優先順位
    // ===================================

    const priorityA =
        getGameOCRCorrectionPriority(a);

    const priorityB =
        getGameOCRCorrectionPriority(b);

    return priorityA - priorityB;
}

// =======================================
// OCR：補正候補の品質診断
// =======================================

function diagnoseGameOCRCorrectionQuality(candidates)
{
    const results = [];

    for(const candidate of candidates ?? [])
    {
        const quality =
            getGameOCRCorrectionMatchQuality(
                candidate
            );

        results.push({
            source:
                candidate.source,

            itemId:
                candidate.itemId ?? null,

            correctionCost:
                getGameOCRCorrectionCost(
                    candidate
                ),

            matchQuality:
                quality.type,

            matchScore:
                quality.score,

            currentPriority:
                getGameOCRCorrectionPriority(
                    candidate
                )
        });
    }

    console.table(results);

    return results;
}
// =======================================
// OCR確認：補正候補の優先度
// =======================================

function getGameOCRCorrectionPriority(candidate)
{
    if(!candidate)
    {
        return 999;
    }

    // 補正元による基本優先度
const sourcePriority = {
    titleBoundary: 10,
    gemEquipment: 15,
    beforeGem: 20,
    gemBoundary: 20,
    leadingChar: 25,
    titleEquipment: 30,
    normalTitleSimilar: 35,
    superRareReparse: 40
};

    let priority =
        sourcePriority[candidate.source] ?? 100;

    // 先頭・境界の1文字補正
    if(candidate.removedChar != null)
    {
        priority -= 5;
    }

    // 複数項目をまとめて補正
    const correctedFields = [
        candidate.superRareId,
        candidate.title,
        candidate.itemId,
        candidate.gemId
    ].filter(value =>
        value != null
    ).length;

    if(correctedFields >= 3)
    {
        priority += 5;
    }

    return priority;
}
// =======================================
// OCR確認：補正候補を優先度別に分類
// =======================================

function groupGameOCRCorrectionCandidates(
    candidates
)
{
    const groups = {
        high: [],
        medium: [],
        low: []
    };

    for(const candidate of candidates ?? [])
    {
        const priority =
            candidate.priority ??
            getGameOCRCorrectionPriority(
                candidate
            );

        if(priority <= 20)
        {
            groups.high.push(candidate);
        }
        else if(priority <= 35)
        {
            groups.medium.push(candidate);
        }
        else
        {
            groups.low.push(candidate);
        }
    }

    return groups;
}

// =======================================
// OCR：先頭1文字の補正候補
// =======================================

function findGameOCRLeadingCharCorrection(text)
{
    const normalized =
        normalizeGameEquipmentText(text);

    const value =
        normalized.normalizedText;

    if(value.length < 2)
    {
        return [];
    }

    // ===================================
    // 元の文字列が完全一致する場合は補正不要
    // ===================================

    const originalMatch =
        matchGameEquipmentText(value);

    if(originalMatch.success)
    {
        return [];
    }

    const firstChar =
        value.charAt(0);

    const remaining =
        value.slice(1);

    // ===================================
    // 先頭1文字を除去して解析
    // ===================================

    let correctedMatch =
        matchGameEquipmentText(
            remaining
        );

    let removedLastChar = null;

    // ===================================
    // 完全一致しなければ末尾1文字を確認
    // ===================================

    if(
        !correctedMatch.success &&
        remaining.length >= 3
    )
    {
        const withoutLastChar =
            remaining.slice(0, -1);

        const retryMatch =
            matchGameEquipmentText(
                withoutLastChar
            );

        if(retryMatch.success)
        {
            correctedMatch = retryMatch;

            removedLastChar =
                remaining.slice(-1);
        }
    }

    // どちらも完全一致できなければ終了
    if(!correctedMatch.success)
    {
        return [];
    }

    const equipment =
        correctedMatch.equipment;

    if(
        !equipment ||
        equipment.itemId == null
    )
    {
        return [];
    }

    const candidates = [];

    // ===================================
    // 候補1：先頭1文字が余計だった場合
    // ===================================

    candidates.push({
        source: "leadingChar",

        superRareId:
            equipment.superRareId ?? null,

        title:
            equipment.title ?? "(無称号)",

        itemId:
            equipment.itemId,

        gemId:
            equipment.gemId ?? null,

        removedChar:
            firstChar,

        removedLastChar,

        correctionType:
            removedLastChar != null
                ? "leadingAndTrailingChar"
                : "removed"
    });

    // ===================================
    // 候補2：「超」の誤認識だった場合
    // ===================================

    const superRareCho =
        superRareData.find(item =>
            item.超レア === "超"
        );

    if(
        firstChar !== "超" &&
        superRareCho &&
        equipment.superRareId == null
    )
    {
        candidates.push({
            source: "leadingChar",

            superRareId:
                superRareCho.id,

            title:
                equipment.title ?? "(無称号)",

            itemId:
                equipment.itemId,

            gemId:
                equipment.gemId ?? null,

            removedChar: null,

            originalChar:
                firstChar,

            removedLastChar,

            correctionType:
                removedLastChar != null
                    ? "superRareAndTrailingChar"
                    : "superRareSubstitution"
        });
    }

    return deduplicateGameOCRCorrectionCandidates(
        candidates
    );
}

// =======================================
// OCR確認：補正候補を共通形式に統合
// =======================================

function collectGameOCRCorrectionCandidates(
    analysis
)
{
    const candidates = [];

    // ===================================
    // 超レア・通常称号の境界補正
    // ===================================

    const boundary =
        analysis.titleBoundaryCorrection;

    if(boundary?.detected)
    {
        candidates.push({
            source: "titleBoundary",

            superRareId:
                boundary.superRareId,

            title:
                boundary.title,

            itemId:
                boundary.itemId,

            gemId: null,

            removedChar:
                boundary.removedChar
        });
    }

    // ===================================
    // 超レア称号からの再解析
    // ===================================

    for(
        const candidate of
        analysis.superRareReparseCandidates ?? []
    )
    {
candidates.push({
    source: "superRareReparse",

    superRareId:
        candidate.superRareId,

    title:
        candidate.title,

    itemId:
        candidate.itemId,

    gemId: null,
    removedChar: null,

    // 再解析の種類
    matchType:
        candidate.matchType ?? null,

    equipmentMatchType:
        candidate.equipmentMatchType ?? null,

    // 超レア称号の編集距離
    rareDistance:
        candidate.rareDistance ?? null,

    // 超レア称号と通常称号の境界位置
    splitIndex:
        candidate.splitIndex ?? null
});
    }

    // ===================================
    // 通常称号＋装備本体の再解析
    // ===================================

    const titleEquipment =
        analysis.titleEquipmentReparse;

    if(titleEquipment)
    {
        for(
            const candidate of
            titleEquipment.equipmentCandidates ?? []
        )
        {
candidates.push({
    source: "titleEquipment",

    superRareId: null,

    title:
        titleEquipment.title,

    itemId:
        candidate.id,

    gemId: null,

    removedChar:
        candidate.removedChar ?? null,

    // 装備本体の一致方法
    matchType:
        candidate.matchType ?? null,

    // 装備名との編集距離
    distance:
        candidate.distance ?? null
});
        }
    }

    // ===================================
    // 宝石改造の境界補正
    // ===================================

    for(
        const candidate of
        analysis.gemBoundaryCandidates ?? []
    )
    {
candidates.push({
    source: "gemBoundary",

    superRareId: null,
    title: null,
    itemId: null,

    gemId:
        candidate.gemId,

    removedChar:
        candidate.removedChar ?? null,

    // 宝石名の補正方法
    matchType:
        candidate.matchType ?? null,

    // 編集距離
    distance:
        candidate.distance ?? null,

    // 補正後の宝石文字列
    correctedGemText:
        candidate.correctedGemText ?? null
});
    }

    // ===================================
    // 宝石括弧直前の境界補正
    // ===================================

    const beforeGem =
        analysis.beforeGemBoundaryCorrection;

    if(beforeGem)
    {
        for(
            const candidate of
            beforeGem.equipmentCandidates ?? []
        )
        {
            candidates.push({
                source: "beforeGem",

                superRareId: null,

                title:
                    beforeGem.title,

                itemId:
                    candidate.id,

                gemId: null,

                removedChar:
                    beforeGem.removedChar
            });
        }
    }

// =======================================
// OCR：先頭1文字の補正候補
// =======================================

for(
    const candidate of
    analysis.leadingCharCandidates ?? []
)
{
    candidates.push({
        ...candidate
    });
}
// =======================================
// OCR：通常称号の類似補正候補
// =======================================

for(
    const candidate of
    analysis.normalTitleSimilarCandidates ?? []
)
{
    candidates.push({
        ...candidate
    });
}    
// 重複を除去
const uniqueCandidates =
    deduplicateGameOCRCorrectionCandidates(
        candidates
    );

// 優先度を付けて並べ替え
return uniqueCandidates
    .map(candidate => ({
        ...candidate,

        priority:
            getGameOCRCorrectionPriority(
                candidate
            )
    }))
    .sort((a, b) =>
        a.priority - b.priority
    );
}
// =======================================
// OCR：装備認識結果の一覧表示
// =======================================

function renderGameOCRReview(analysisResult)
{
    const summary =
        document.getElementById(
            "gameOCRReviewSummary"
        );

    const list =
        document.getElementById(
            "gameOCRReviewList"
        );

    if(!summary || !list)
    {
        return;
    }

    list.replaceChildren();

    const items =
        analysisResult.equipmentList ?? [];
// =======================================
// OCR：装備確認データの初期化
// =======================================

gameOCRReviewSelections = items.map(item =>
{
    const analysis = item.analysis;

    const equipment =
        analysis.equipment;
// パンドラマークの候補を検出
const pandoraDetection =
    detectGameOCRPandoraMark(
        item.originalText
    );

    const isMatched =
        analysis.status === "matched";

    return {
        index: item.index,

        // 元のOCR文字列
        originalText:
            item.originalText,

// 装備本体
itemId:
    equipment?.itemId ??
    getSingleOCRCandidateId(
        analysis.equipmentCandidates,
        "itemId"
    ),
// OCRで検出した装備本体の候補
equipmentCandidates:
    analysis.equipmentCandidates ?? [],    
// 称号境界の補正候補
titleBoundaryCorrection:
    analysis.titleBoundaryCorrection ?? null,
// 超レア称号からの再解析候補
superRareReparseCandidates:
    analysis.superRareReparseCandidates ?? [],
// 通常称号＋装備本体の再解析候補
titleEquipmentReparse:
    analysis.titleEquipmentReparse ?? null,
// 宝石改造の境界補正候補
gemBoundaryCandidates:
    analysis.gemBoundaryCandidates ?? [],
// 宝石括弧直前の境界補正候補
beforeGemBoundaryCorrection:
    analysis.beforeGemBoundaryCorrection ?? null,
// 統合されたOCR補正候補
correctionCandidates:
    analysis.correctionCandidates ?? [],
        // 超レア称号
        superRareId:
            equipment?.superRareId ??
            analysis.superRareId ??
            null,
// OCRで検出した超レア称号の類似候補
superRareCandidates:
    analysis.superRareCandidates ?? [],
        // 通常称号
        title:
            equipment?.title ??
            analysis.title ??
            "(無称号)",

// 宝石改造
gemId:
    equipment?.gemId ??
    getSingleOCRCandidateId(
        analysis.gemResult?.candidates,
        "gemId"
    ),
// OCRで検出した宝石改造の候補
gemCandidates:
    analysis.gemResult?.candidates ?? [],
        // パンドラ：OCRではまだ判定しない
        pandora: false,
// パンドラマークの検出情報
pandoraCandidate:
    pandoraDetection.detected,

pandoraMark:
    pandoraDetection.mark,
        // OCRの判定状態
        originalStatus:
            analysis.status,

        // 全項目の確認状態
        confirmed: false,

        // 手動修正したか
        modified: false
    };
});
    const counts = {
        matched: 0,
        candidate: 0,
        ambiguous: 0,
        notFound: 0
    };

    items.forEach(item =>
    {
        const status =
            item.analysis.status;

        if(
            Object.prototype.hasOwnProperty.call(
                counts,
                status
            )
        )
        {
            counts[status]++;
        }
    });

    summary.textContent =
        `認識 ${items.length}件 / ` +
        `一致 ${counts.matched}件 / ` +
        `候補 ${counts.candidate}件 / ` +
        `複数候補 ${counts.ambiguous}件 / ` +
        `未特定 ${counts.notFound}件`;

// =======================================
// OCR確認：一括追加ボタン
// =======================================

const importArea =
    document.createElement("div");

importArea.className =
    "game-ocr-import-area";

const importButton =
    document.createElement("button");

importButton.type = "button";
importButton.className =
    "game-ocr-import-button";

importButton.textContent =
    "確認済み装備を一括追加";

const importMessage =
    document.createElement("span");

importMessage.className =
    "game-ocr-import-message";

importButton.addEventListener(
    "click",
    () =>
    {
        const result =
            applyGameOCRImport();

        importMessage.textContent =
            result.message;

        importMessage.dataset.success =
            String(result.success);

        if(result.success)
        {
            list.querySelectorAll(
                ".game-ocr-review-row"
            ).forEach((row, index) =>
            {
                const selection =
                    gameOCRReviewSelections[index];

                const display =
                    row.querySelector(
                        ".game-ocr-review-import-status"
                    );

                if(!display || !selection)
                {
                    return;
                }

                if(selection.importStatus === "added")
                {
                    display.textContent =
                        `追加済み（装備枠${selection.importSlot}）`;

                    display.dataset.status =
                        "added";
                }
                else if(selection.importStatus === "skipped")
                {
                    display.textContent =
                        "重複スキップ";

                    display.dataset.status =
                        "skipped";
                }
                else
                {
                    display.textContent = "";
                    delete display.dataset.status;
                }
            });
        }
    }
);

importArea.append(
    importButton,
    importMessage
);

// 確認一覧の上部に表示
list.appendChild(importArea);
    
    // ===================================
    // 装備ごとの表示
    // ===================================

    items.forEach(item =>
    {
        const analysis =
            item.analysis;

        const row =
            document.createElement("div");

        row.className =
            "game-ocr-review-row";

        row.dataset.status =
            analysis.status;

        // 装備番号
        const number =
            document.createElement("strong");

        number.className =
            "game-ocr-review-number";

        number.textContent =
            `装備 ${item.index}`;

        // 認識した文字列
        const text =
            document.createElement("div");

        text.className =
            "game-ocr-review-text";

        text.textContent =
            item.originalText;

        // 判定
        const status =
            document.createElement("span");
// =======================================
// OCR確認：追加結果の表示欄
// =======================================

const importStatus =
    document.createElement("span");

importStatus.className =
    "game-ocr-review-import-status";

function updateImportStatus()
{
    if(selection.importStatus === "added")
    {
        importStatus.textContent =
            `追加済み（装備枠${selection.importSlot}）`;

        importStatus.dataset.status =
            "added";
    }
    else if(selection.importStatus === "skipped")
    {
        importStatus.textContent =
            "重複スキップ";

        importStatus.dataset.status =
            "skipped";
    }
    else
    {
        importStatus.textContent = "";
        delete importStatus.dataset.status;
    }
}
        status.className =
            "game-ocr-review-status";

        const statusLabels = {
            matched: "一致",
            candidate: "候補あり",
            ambiguous: "複数候補",
            notFound: "未特定"
        };

        status.textContent =
            statusLabels[analysis.status] ??
            "要確認";

row.append(
    number,
    status,
    importStatus,
    text
);
// =======================================
// OCR確認：通常称号の修正
// =======================================

const titleArea =
    document.createElement("div");

titleArea.className =
    "game-ocr-review-field";

const titleLabel =
    document.createElement("label");

titleLabel.textContent =
    "通常称号";

const titleSelect =
    document.createElement("select");

titleSelect.className =
    "game-ocr-review-title";

titleSelect.setAttribute(
    "aria-label",
    `装備${item.index}の通常称号`
);

// 選択肢を生成
NORMAL_EQUIPMENT_TITLES.forEach(title =>
{
    titleSelect.add(
        new Option(title, title)
    );
});

// 現在の解析結果を反映
const selection =
    gameOCRReviewSelections[
        item.index - 1
    ];

titleSelect.value =
    selection?.title ?? "(無称号)";

// ===================================
// 通常称号を変更
// ===================================

titleSelect.addEventListener(
    "change",
    () =>
    {
        if(!selection)
        {
            return;
        }

        selection.title =
            titleSelect.value;

invalidateOCRConfirmation();
        
        status.textContent =
            "通常称号を修正済み";

        row.dataset.status =
            "partial";
    }
);

titleArea.append(
    titleLabel,
    titleSelect
);

row.appendChild(titleArea);
// =======================================
// OCR確認：超レア称号の修正
// =======================================

const superRareField =
    createGameOCRSearchField({
        label: "超レア称号",

        items: superRareData,

        selectedId:
            selection.superRareId,

        getName:
            item => item.超レア,

        onChange:
            id =>
            {
                selection.superRareId = id;
invalidateOCRConfirmation();
                status.textContent =
                    "超レア称号を修正済み";

                row.dataset.status =
                    "partial";
            }
    });

row.appendChild(superRareField);
// =======================================
// OCR確認：超レア称号の類似候補
// =======================================

if(selection.superRareCandidates.length > 0)
{
    const candidateArea =
        document.createElement("div");

    candidateArea.className =
        "game-ocr-superrare-candidates";

    const candidateLabel =
        document.createElement("span");

    candidateLabel.textContent =
        "OCR候補：";

    candidateArea.appendChild(
        candidateLabel
    );

    selection.superRareCandidates.forEach(
        candidate =>
        {
            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "game-ocr-superrare-candidate-button";

            button.textContent =
                candidate.name;

button.addEventListener(
    "click",
    () =>
    {
        superRareField.setSelectedId(
            candidate.superRareId
        );
    }
);
            
            candidateArea.appendChild(
                button
            );
        }
    );

    superRareField.appendChild(
        candidateArea
    );
}
// =======================================
// OCR確認：宝石改造の修正
// =======================================

const gemField =
    createGameOCRSearchField({
        label: "宝石改造",

        items: itemData.filter(
            item =>
                item.大分類 === "宝石"
        ),

        selectedId:
            selection.gemId,

        getName:
            item => item.装備名,

        onChange:
            id =>
            {
                selection.gemId = id;
invalidateOCRConfirmation();
                status.textContent =
                    "宝石改造を修正済み";

                row.dataset.status =
                    "partial";
            }
    });

row.appendChild(gemField);
// =======================================
// OCR確認：宝石改造の候補表示
// =======================================

if(selection.gemCandidates.length > 0)
{
    const candidateArea =
        document.createElement("div");

    candidateArea.className =
        "game-ocr-gem-candidates";

    const candidateLabel =
        document.createElement("span");

    candidateLabel.textContent =
        "OCR候補：";

    candidateArea.appendChild(
        candidateLabel
    );

    selection.gemCandidates.forEach(
        candidate =>
        {
            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "game-ocr-gem-candidate-button";

            button.textContent =
                candidate.name;

            button.addEventListener(
                "click",
                () =>
                {
                    gemField.setSelectedId(
                        candidate.gemId
                    );
                }
            );

            candidateArea.appendChild(
                button
            );
        }
    );

    gemField.appendChild(
        candidateArea
    );
}

// =======================================
// OCR確認：装備本体の検索・修正
// =======================================

const equipmentField =
    createGameOCRSearchField({
        label: "装備本体",

// 装備可能なアイテムを対象にする
items: itemData.filter(
    item =>
        isGameOCREquippableItem(item)
),
        
        // 完全一致した場合は初期表示
        selectedId:
            selection.itemId,

        getName:
            item => item.装備名,

        onChange:
            id =>
            {
                selection.itemId = id;
invalidateOCRConfirmation();
                status.textContent =
                    id !== null
                        ? "装備本体を選択済み"
                        : "装備本体を確認してください";

                row.dataset.status =
                    "partial";
            }
    });

row.appendChild(equipmentField);
// =======================================
// OCR確認：装備本体の候補表示
// =======================================

if(selection.equipmentCandidates.length > 0)
{
    const candidateArea =
        document.createElement("div");

    candidateArea.className =
        "game-ocr-equipment-candidates";

    const candidateLabel =
        document.createElement("span");

    candidateLabel.textContent =
        "OCR候補：";

    candidateArea.appendChild(
        candidateLabel
    );

    selection.equipmentCandidates.forEach(
        candidate =>
        {
            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "game-ocr-equipment-candidate-button";

            button.textContent =
                candidate.name;

            button.addEventListener(
                "click",
                () =>
                {
                    equipmentField.setSelectedId(
                        candidate.itemId
                    );
                }
            );

            candidateArea.appendChild(
                button
            );
        }
    );

}     

// =======================================
// OCR確認：統合補正候補
// =======================================

const correctionCandidates =
    selection.correctionCandidates ?? [];

if(correctionCandidates.length > 0)
{
// =======================================
// 統合補正候補の表示領域
// =======================================

const correctionArea =
    document.createElement("div");

correctionArea.className =
    "game-ocr-boundary-correction";

const correctionLabel =
    document.createElement("span");

correctionLabel.textContent =
    "統合補正候補：";

correctionArea.appendChild(
    correctionLabel
);

// 優先度別に分類
const groupedCandidates =
    groupGameOCRCorrectionCandidates(
        correctionCandidates
    );

// 統合補正候補はすべて常時表示
const candidateArea =
    document.createElement("div");

candidateArea.className =
    "game-ocr-correction-buttons";

correctionArea.appendChild(
    candidateArea
);
    
const orderedCandidates = [
    ...groupedCandidates.high,
    ...groupedCandidates.medium,
    ...groupedCandidates.low
];
for(const candidate of orderedCandidates)
    {
        const button =
            document.createElement("button");

        button.type = "button";

        button.className =
            "game-ocr-boundary-correction-button";

        const parts = [];

        if(candidate.superRareId != null)
        {
            const rare =
                superRareData.find(item =>
                    String(item.id) ===
                    String(candidate.superRareId)
                );

            if(rare)
            {
                parts.push(rare.超レア);
            }
        }

        if(candidate.title != null)
        {
            parts.push(candidate.title);
        }

        if(candidate.itemId != null)
        {
            const equipment =
                itemData.find(item =>
                    String(item.id) ===
                    String(candidate.itemId)
                );

            if(equipment)
            {
                parts.push(equipment.装備名);
            }
        }

        if(candidate.gemId != null)
        {
            const gem =
                itemData.find(item =>
                    String(item.id) ===
                    String(candidate.gemId)
                );

            if(gem)
            {
                parts.push(
                    `[${gem.装備名}]`
                );
            }
        }

let correctionNote = "";

if(candidate.correctionType === "superRareSubstitution")
{
    correctionNote =
        `（${candidate.originalChar} → 超）`;
}
else if(candidate.source === "normalTitleSimilar")
{
    correctionNote =
        `（称号補正：${candidate.recognizedTitle} → ${candidate.title}）`;
}
else if(candidate.source === "gemEquipment")
{
    const notes = [];

    if(candidate.removedLeadingChar != null)
    {
        notes.push(
            `先頭除去：${candidate.removedLeadingChar}`
        );
    }

    if(candidate.removedPrefixChar != null)
    {
        notes.push(
            `識別子直後除去：${candidate.removedPrefixChar}`
        );
    }

    if(candidate.prefixMatchType === "similar")
    {
        notes.push(
            "宝石識別子を補正"
        );
    }

    correctionNote =
        notes.length > 0
            ? `（${notes.join(" / ")}）`
            : "";
}
else if(candidate.removedChar != null)
{
    correctionNote =
        `（除去：${candidate.removedChar}）`;
}
        
button.textContent =
    parts.join(" / ") +
    correctionNote;
        
        button.addEventListener(
            "click",
            () =>
            {
                // 超レア称号
// =======================================
// 超レア称号の更新
// =======================================

// 先頭文字補正・宝石装備補正は「なし」も反映
if(
    candidate.source === "leadingChar" ||
    candidate.source === "gemEquipment"
)
{
    superRareField.setSelectedId(
        candidate.superRareId
    );
}
else if(candidate.superRareId != null)
{
    superRareField.setSelectedId(
        candidate.superRareId
    );
}
                
                // 通常称号
                if(candidate.title != null)
                {
                    titleSelect.value =
                        candidate.title;

                    selection.title =
                        candidate.title;
                }

                // 装備本体
                if(candidate.itemId != null)
                {
                    equipmentField.setSelectedId(
                        candidate.itemId
                    );
                }

// =======================================
// OCR：宝石改造の更新
// =======================================

if(candidate.source === "gemEquipment")
{
    // 宝石改造が特定されている
    if(candidate.gemId != null)
    {
        gemField.setSelectedId(
            candidate.gemId
        );
    }
    // 宝石改造が存在しないと判定できる
    else if(
        candidate.hasGemModification === false ||
        (
            candidate.hasGemModification == null &&
            candidate.correctionType ===
                "gemEquipmentCorrection"
        )
    )
    {
        gemField.setSelectedId(null);
    }

    // 宝石改造が存在するが未特定の場合は
    // 現在の選択内容を維持する
}
else if(candidate.gemId != null)
{
    gemField.setSelectedId(
        candidate.gemId
    );
}
                
                // 確定状態を解除
                invalidateOCRConfirmation();

                status.textContent =
                    "統合補正候補を反映しました";

                row.dataset.status =
                    "partial";
            }
        );

// =======================================
// 優先度に応じた表示先
// =======================================

candidateArea.appendChild(
    button
);
    }
row.appendChild(
    correctionArea
);

}
// =======================================
// OCR確認：パンドラの設定
// =======================================

const pandoraArea =
    document.createElement("div");

pandoraArea.className =
    "game-ocr-review-field";

const pandoraLabel =
    document.createElement("label");

pandoraLabel.textContent =
    "パンドラ";

// =======================================
// OCR確認：パンドラのトグルボタン
// =======================================

const pandoraButton =
    document.createElement("button");

pandoraButton.type = "button";

pandoraButton.className =
    "game-ocr-review-pandora-toggle";

pandoraButton.setAttribute(
    "aria-label",
    `装備${item.index}のパンドラ切り替え`
);

// ===================================
// ボタン表示を更新
// ===================================

function updateOCRPandoraButton()
{
    const isOn =
        selection.pandora === true;

    pandoraButton.textContent =
        isOn ? "ON" : "OFF";

    pandoraButton.classList.toggle(
        "is-on",
        isOn
    );

    pandoraButton.setAttribute(
        "aria-pressed",
        String(isOn)
    );

    pandoraButton.title =
        isOn
            ? "パンドラをOFFにする"
            : "パンドラをONにする";
}

// 初期表示
updateOCRPandoraButton();

// ===================================
// クリックでON/OFF切り替え
// ===================================

pandoraButton.addEventListener(
    "click",
    () =>
    {
        selection.pandora =
            selection.pandora !== true;

        updateOCRPandoraButton();

invalidateOCRConfirmation();
        status.textContent =
            "パンドラを変更しました";

        row.dataset.status =
            "partial";
    }
);
        
pandoraArea.append(
    pandoraLabel,
    pandoraButton
);
// =======================================
// OCR確認：パンドラON候補の表示
// =======================================

if(selection.pandoraCandidate)
{
    const candidateNotice =
        document.createElement("span");

    candidateNotice.className =
        "game-ocr-pandora-candidate";

    candidateNotice.textContent =
        `ON候補（認識記号：${selection.pandoraMark}）`;

    pandoraArea.appendChild(
        candidateNotice
    );
}
row.appendChild(pandoraArea);

// =======================================
// OCR確認：装備を確定
// =======================================

const confirmArea =
    document.createElement("div");

confirmArea.className =
    "game-ocr-review-confirm-area";

const confirmButton =
    document.createElement("button");

confirmButton.type = "button";

confirmButton.className =
    "game-ocr-review-confirm-button";

confirmButton.textContent =
    "この装備を確定";

const confirmMessage =
    document.createElement("span");

// =======================================
// OCR確認：確定状態・追加結果を解除
// =======================================

function invalidateOCRConfirmation()
{
    // 確定状態を解除
    selection.modified = true;
    selection.confirmed = false;

    // 確定メッセージを消す
    confirmMessage.textContent = "";

    // 過去の追加結果を解除
    selection.importStatus = "unconfirmed";
    selection.importSlot = null;

    // 追加結果の表示を消す
    const importStatusDisplay =
        row.querySelector(
            ".game-ocr-review-import-status"
        );

    if(importStatusDisplay)
    {
        importStatusDisplay.textContent = "";
        delete importStatusDisplay.dataset.status;
    }

    // 行を未確定状態に戻す
    row.dataset.status = "partial";
}
confirmMessage.className =
    "game-ocr-review-confirm-message";

// ===================================
// 確定ボタン
// ===================================

confirmButton.addEventListener(
    "click",
    () =>
    {
        const result =
            validateGameOCRSelection(
                selection
            );

        if(!result.valid)
        {
            confirmMessage.textContent =
                result.message;

            return;
        }

        selection.confirmed = true;

        status.textContent =
            "確認済み";

        row.dataset.status =
            "confirmed";

        confirmMessage.textContent =
            "装備情報を確定しました";
    }
);

confirmArea.append(
    confirmButton,
    confirmMessage
);

row.appendChild(confirmArea);

// =======================================
// OCR確認：入力欄の表示順序
// =======================================

const correctionAreaElement =
    row.querySelector(
        ".game-ocr-boundary-correction"
    );

if(correctionAreaElement)
{
    row.appendChild(
        correctionAreaElement
    );
}

row.append(
    pandoraArea,
    superRareField,
    titleArea,
    equipmentField,
    gemField,
    confirmArea
);
        
                list.appendChild(row);
    });
}
// =======================================
// OCR：テスト画面の初期化
// =======================================

function initializeGameOCRTest()
{
    const fileInput =
        document.getElementById(
            "gameOCRFileInput"
        );

    const button =
        document.getElementById(
            "gameOCRTestButton"
        );

    const status =
        document.getElementById(
            "gameOCRStatus"
        );

    const resultArea =
        document.getElementById(
            "gameOCRResult"
        );

    if(
        !fileInput ||
        !button ||
        !status ||
        !resultArea
    )
    {
        return;
    }

    button.addEventListener(
        "click",
        async () =>
        {
            const file =
                fileInput.files?.[0];

            if(!file)
            {
                status.textContent =
                    "画像を選択してください";
                return;
            }

            button.disabled = true;

            status.textContent =
                "画像を解析しています...";

            resultArea.value = "";

            try
            {
                const text =
                    await recognizeGameScreenshot(
                        file
                    );

                resultArea.value = text;

                status.textContent =
                    "読み取り完了";

                console.log(
                    "OCR結果:",
                    text
                );
// OCR結果を装備単位に分割・解析
const analysisResult =
    analyzeEquipmentSetOCRText(text);

const analysis =
    analysisResult.equipmentList;
// 装備認識結果を画面に表示
renderGameOCRReview(
    analysisResult
);
                
console.log(
    "装備解析件数:",
    analysis.length
);

console.table(
    analysis.map(item => ({
        番号: item.index,
        認識文字列: item.originalText,
        判定: item.analysis.status,
        一致方法: item.analysis.matchType
    }))
);
console.log(
    "除外した先頭文字列:",
    analysisResult.removedHeader
);

console.log(
    "除外した末尾文字列:",
    analysisResult.removedFooter
);

console.log(
    "前処理の警告:",
    analysisResult.warnings
);
                
            }
            catch(error)
            {
                console.error(error);

                status.textContent =
                    "読み取りに失敗しました";
            }
            finally
            {
                button.disabled = false;
            }
        }
    );
}

if(document.readyState === "loading")
{
    document.addEventListener(
        "DOMContentLoaded",
        initializeGameOCRTest,
        { once: true }
    );
}
else
{
    initializeGameOCRTest();
}
// =======================================
// OCR：回帰テスト（詳細版）
// =======================================

function runGameOCRRegressionTests()
{
    const tests = [

        // ===================================
        // ① 通常装備の完全一致
        // ===================================
        {
            name: "通常装備の完全一致",
            text: "進化の書",

            expected: {
                status: "matched",
                itemId: 200508
            }
        },

        // ===================================
        // ② 通常称号＋宝石改造
        // ===================================
        {
            name: "通常称号＋宝石改造",
            text:
                "宿った招き猫[マラカイト]",

            expected: {
                status: "matched",
                itemId: 230315,
                title: "宿った"
            }
        },

        // ===================================
        // ③ 宝石装備の前方一致
        // ===================================
        {
            name: "宝石装備の前方一致",
            text:
                "[宝石]偽装されし伝説のクンツァ",

            expected: {
                status: "candidate",
                candidateItemId: 220420
            }
        },

        // ===================================
        // ④ 超レア誤認識＋通常称号
        // ===================================
        {
            name: "超レア誤認識＋通常称号",
            text:
                "[宝石]炎いの中心にある宿ったモ",

            expected: {
                status: "notFound",
                superRareCandidateId: 1,
                title: "宿った"
            }
        },

        // ===================================
        // ⑤ 先頭衍字＋末尾ノイズ
        // ===================================
        {
            name: "先頭衍字＋末尾ノイズ",
            text:
                "文和進化の書|",

            expected: {
                status: "notFound",

                correctionTypes: [
                    "leadingAndTrailingChar",
                    "superRareAndTrailingChar"
                ],

                correctionItemId: 200508
            }
        }
    ];

    const results = [];

    // ===================================
    // 装備解析テスト
    // ===================================

    for(const test of tests)
    {
        const analysis =
            analyzeGameEquipmentText(
                test.text
            );

        const expected =
            test.expected;

        const checks = [];

        // 解析状態
        if(expected.status !== undefined)
        {
            checks.push(
                analysis.status ===
                expected.status
            );
        }

        // 装備ID
        if(expected.itemId !== undefined)
        {
            checks.push(
                String(
                    analysis.equipment?.itemId
                ) ===
                String(expected.itemId)
            );
        }

        // 通常称号
        if(expected.title !== undefined)
        {
            checks.push(
                (
                    analysis.title ??
                    analysis.equipment?.title
                ) === expected.title
            );
        }

        // 装備候補ID
        if(
            expected.candidateItemId !==
            undefined
        )
        {
            checks.push(
                (
                    analysis.equipmentCandidates ??
                    []
                ).some(candidate =>
                    String(candidate.itemId) ===
                    String(
                        expected.candidateItemId
                    )
                )
            );
        }

        // 超レア候補ID
        if(
            expected.superRareCandidateId !==
            undefined
        )
        {
            checks.push(
                (
                    analysis.superRareCandidates ??
                    []
                ).some(candidate =>
                    String(
                        candidate.superRareId
                    ) ===
                    String(
                        expected.superRareCandidateId
                    )
                )
            );
        }

        // 統合補正候補の装備ID
        if(
            expected.correctionItemId !==
            undefined
        )
        {
            checks.push(
                (
                    analysis.correctionCandidates ??
                    []
                ).some(candidate =>
                    String(candidate.itemId) ===
                    String(
                        expected.correctionItemId
                    )
                )
            );
        }

        // 統合補正候補の種類
        if(expected.correctionTypes)
        {
            for(
                const type of
                expected.correctionTypes
            )
            {
                checks.push(
                    (
                        analysis.correctionCandidates ??
                        []
                    ).some(candidate =>
                        candidate.correctionType ===
                        type
                    )
                );
            }
        }

        results.push({
            category: "解析",
            name: test.name,
            success:
                checks.every(Boolean),
            checks:
                `${checks.filter(Boolean).length}/${checks.length}`
        });
    }

    // ===================================
    // 改行分割テスト
    // ===================================

    const splitTests = [
        {
            name: "装備セット名の誤連結防止",

            text: [
                "支配者の指輪",
                "装備セット20育成2",
                "七支刀"
            ].join("\n"),

            expectedSeparated: [
                "支配者の指輪",
                "七支刀"
            ]
        },

        {
            name: "通常装備名の途中改行",

            text: [
                "宿った招き",
                "猫[マラカイト]"
            ].join("\n"),

            expectedJoined:
                "宿った招き猫[マラカイト]"
        },

        {
            name: "宝石装備名の途中改行",

            text: [
                "[宝石]偽装されし伝説のクンツァ",
                "イト"
            ].join("\n"),

            expectedJoined:
                "[宝石]偽装されし伝説のクンツァイト"
        },

        {
            name: "装備条件＋宝石改造の途中改行",

            text: [
                "お気に入りの壊れた浮雲驚竜※ピグミー",
                "チャム専用※アンデッドマン専用[エメラ",
                "ルド]"
            ].join("\n"),

            expectedJoined:
                "お気に入りの壊れた浮雲驚竜※ピグミーチャム専用※アンデッドマン専用[エメラルド]"
        }
    ];

    for(const test of splitTests)
    {
        const split =
            splitGameEquipmentTexts(
                test.text
            );

        let success = false;

        if(test.expectedJoined)
        {
            success =
                split.includes(
                    test.expectedJoined
                );
        }

        if(test.expectedSeparated)
        {
            success =
                test.expectedSeparated.every(
                    text =>
                        split.includes(text)
                );
        }

        results.push({
            category: "分割",
            name: test.name,
            success,
            checks: success ? "1/1" : "0/1"
        });
    }

    // ===================================
    // 結果表示
    // ===================================

    console.table(results);

    const passed =
        results.filter(result =>
            result.success
        ).length;

    const failed =
        results.length - passed;

    console.log(
        `OCR回帰テスト：${passed}/${results.length}件成功`
    );

    if(failed > 0)
    {
        console.warn(
            `失敗：${failed}件`
        );
    }
    else
    {
        console.log(
            "すべてのOCR回帰テストに成功しました"
        );
    }

    return results;
}
// =======================================
// 装備名・ふりがなの部分一致検索
// =======================================

function matchesEquipmentSearch(item, keyword)
{
    const query =
        normalizeEquipmentText(keyword);

    if(query === "")
    {
        return true;
    }

    const name =
        normalizeEquipmentText(item.装備名);

    const readings =
        Array.isArray(item.ふりがな)
            ? item.ふりがな
            : [item.ふりがな ?? ""];

    return (
        name.includes(query) ||
        readings.some(
            reading =>
                normalizeEquipmentText(reading)
                    .includes(query)
        )
    );
}
// =======================================
// 超レア称号の名前・ふりがな検索
// =======================================

function matchesSuperRareSearch(item, keyword)
{
    const query =
        normalizeEquipmentText(keyword);

    if(query === "")
    {
        return true;
    }

    // 超レア称号名
    const name =
        normalizeEquipmentText(item.超レア);

    // ふりがな
    const readings =
        Array.isArray(item.ふりがな)
            ? item.ふりがな
            : [item.ふりがな ?? ""];

    return (
        name.includes(query) ||
        readings.some(
            reading =>
                normalizeEquipmentText(reading)
                    .includes(query)
        )
    );
}
// =======================================
// 宝石改造の検索
// =======================================

function searchGemEquipment(keyword)
{
    return itemData.filter(
        item =>
        {
            // 宝石だけを対象にする
            if(item.大分類 !== "宝石")
            {
                return false;
            }

            // 装備名・ふりがな検索
            return matchesEquipmentSearch(
                item,
                keyword
            );
        }
    );
}
// =======================================
// 通常装備の検索候補取得
// =======================================

function searchNormalEquipment(keyword)
{
    const character =
        getCurrentEquipmentCharacter();

    const excludedCategories = [
        "固有装備",
        "個性1",
        "個性2",
        "魔造生物",
        "合成アイテム"
    ];

    return itemData.filter(
        item =>
        {
            // 通常装備以外の分類
            if(
                excludedCategories.includes(
                    item.大分類
                )
            )
            {
                return false;
            }

            // 装備条件
            if(!canEquipItem(item, character))
            {
                return false;
            }

            // 名前検索
            return matchesEquipmentSearch(
                item,
                keyword
            );
        }
    );
}
// =======================================
// 通常装備の検索・分類選択画面
// =======================================

// 装備検索画面のイベント解除用
let equipmentSearchCleanup = null;

// =======================================
// PCで検索欄を自動選択するか判定
// =======================================

function shouldAutoFocusSearch()
{
    return window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;
}
// =======================================
// 検索画面共通：キーボード操作
// =======================================

function setupSearchKeyboardNavigation(
    input,
    results,
    resultSelector
)
{
    function getCandidates()
    {
        return [
            ...results.querySelectorAll(
                resultSelector
            )
        ].filter(
            element =>
                !element.disabled &&
                !element.hidden
        );
    }

    // 検索欄から候補へ移動
    input.addEventListener(
        "keydown",
        event =>
        {
            if(
                event.isComposing ||
                event.keyCode === 229
            )
            {
                return;
            }

            const candidates =
                getCandidates();

            if(candidates.length === 0)
            {
                return;
            }

            if(event.key === "ArrowDown")
            {
                event.preventDefault();
                candidates[0].focus();
            }
            else if(event.key === "ArrowUp")
            {
                event.preventDefault();

                candidates[
                    candidates.length - 1
                ].focus();
            }
            else if(
                event.key === "Enter" &&
                candidates.length === 1
            )
            {
                event.preventDefault();
                candidates[0].click();
            }
        }
    );

    // 候補間を移動
    results.addEventListener(
        "keydown",
        event =>
        {
            if(
                event.isComposing ||
                event.keyCode === 229
            )
            {
                return;
            }

            const candidates =
                getCandidates();

            const index =
                candidates.indexOf(
                    document.activeElement
                );

            if(index < 0)
            {
                return;
            }

            if(event.key === "ArrowDown")
            {
                event.preventDefault();

                candidates[
                    Math.min(
                        index + 1,
                        candidates.length - 1
                    )
                ].focus();
            }
            else if(event.key === "ArrowUp")
            {
                event.preventDefault();

                if(index === 0)
                {
                    input.focus();
                }
                else
                {
                    candidates[index - 1].focus();
                }
            }
            else if(event.key === "Enter")
            {
                event.preventDefault();
                candidates[index].click();
            }
        }
    );
}
// =======================================
// 装備確定後のフォーカス移動
// =======================================

function focusNextEquipmentPicker(index)
{
    if(!shouldAutoFocusSearch())
    {
        return;
    }

    const area =
        document.getElementById(
            "normalEquipmentArea"
        );

    if(!area)
    {
        return;
    }

    const pickers = [
        ...area.querySelectorAll(
            ".normal-equipment-picker"
        )
    ];

    // 次の装備枠
    const nextPicker =
        pickers[index + 1];

    // 最終枠なら現在の装備枠に戻す
    const target =
        nextPicker ??
        pickers[index];

    if(target)
    {
        target.focus({
            preventScroll: true
        });
    }
}
// =======================================
// 装備欄：指定項目の次へフォーカス
// =======================================

function focusNextEquipmentControl(
    index,
    currentSelector
)
{
    if(!shouldAutoFocusSearch())
    {
        return;
    }

    const area =
        document.getElementById(
            "normalEquipmentArea"
        );

    if(!area)
    {
        return;
    }

    const rows = [
        ...area.querySelectorAll(
            ".normal-equipment-row"
        )
    ];

    const row = rows[index];

    if(!row)
    {
        return;
    }

    // 操作可能な入力項目
    const controls = [
        ...row.querySelectorAll(
            "button, select, input"
        )
    ].filter(element =>
        !element.disabled &&
        !element.hidden &&
        element.getClientRects().length > 0
    );

    const currentIndex =
        controls.findIndex(
            element =>
                element.matches(currentSelector)
        );

    if(currentIndex < 0)
    {
        return;
    }

    // 同じ装備枠の次の項目
    let target =
        controls[currentIndex + 1];

    // 最後の項目なら次の装備枠
    if(!target)
    {
        target =
            rows[index + 1]?.querySelector(
                ".normal-equipment-picker"
            );
    }

    target?.focus({
        preventScroll: true
    });
}
// =======================================
// 通常装備欄：Tab移動
// =======================================

function setupEquipmentTabNavigation()
{
    const area =
        document.getElementById(
            "normalEquipmentArea"
        );

    if(!area)
    {
        return;
    }

    // イベントの二重登録防止
    if(area.dataset.tabNavigationReady === "true")
    {
        return;
    }

    area.dataset.tabNavigationReady = "true";

    const selectors = [
        ".normal-equipment-pandora",
        ".normal-equipment-super-rare",
        ".normal-equipment-title",
        ".normal-equipment-picker",
        ".normal-equipment-gem"
    ];

    area.addEventListener(
        "keydown",
        event =>
        {
            if(
                event.key !== "Tab" ||
                !shouldAutoFocusSearch()
            )
            {
                return;
            }

            const current =
                document.activeElement;

            const row =
                current.closest(
                    ".normal-equipment-row"
                );

            if(!row)
            {
                return;
            }

            const rows = [
                ...area.querySelectorAll(
                    ".normal-equipment-row"
                )
            ];

            const rowIndex =
                rows.indexOf(row);

            const controls =
                selectors.map(selector =>
                    row.querySelector(selector)
                ).filter(element =>
                    element &&
                    !element.disabled &&
                    element.getClientRects().length > 0
                );

            const currentIndex =
                controls.indexOf(current);

            if(currentIndex < 0)
            {
                return;
            }

            const backward =
                event.shiftKey;

            let target = null;

            if(backward)
            {
                target =
                    controls[currentIndex - 1];

                if(!target && rowIndex > 0)
                {
                    const previousRow =
                        rows[rowIndex - 1];

                    target =
                        previousRow.querySelector(
                            ".normal-equipment-gem"
                        );
                }
            }
            else
            {
                target =
                    controls[currentIndex + 1];

                if(!target)
                {
                    target =
                        rows[rowIndex + 1]
                            ?.querySelector(
                                ".normal-equipment-pandora"
                            );
                }
            }

            if(!target)
            {
                return;
            }

            event.preventDefault();

            target.focus({
                preventScroll: true
            });
        }
    );
}
// =======================================
// 通常装備：フォーカスを復元
// =======================================

function restoreEquipmentControlFocus(
    index,
    selector
)
{
    if(!shouldAutoFocusSearch())
    {
        return;
    }

    const area =
        document.getElementById(
            "normalEquipmentArea"
        );

    if(!area)
    {
        return;
    }

    const rows = [
        ...area.querySelectorAll(
            ".normal-equipment-row"
        )
    ];

    const target =
        rows[index]?.querySelector(
            selector
        );

    if(
        target &&
        !target.disabled &&
        target.getClientRects().length > 0
    )
    {
        target.focus({
            preventScroll: true
        });
    }
}
// =======================================
// 通常称号の検索データ
// =======================================

const NORMAL_TITLE_SEARCH_DATA = [
    {
        title: "最低な",
        words: ["さいていな", "最低な"]
    },
    {
        title: "臭い",
        words: ["くさい", "臭い"]
    },
    {
        title: "(無称号)",
        words: [
            "むしょうごう",
            "無称号",
            "(無称号)"
        ]
    },
    {
        title: "名工の",
        words: ["めいこうの", "名工の"]
    },
    {
        title: "魔性の",
        words: ["ましょうの", "魔性の"]
    },
    {
        title: "宿った",
        words: ["やどった", "宿った"]
    },
    {
        title: "伝説の",
        words: ["でんせつの", "伝説の"]
    },
    {
        title: "恐ろしい",
        words: ["おそろしい", "恐ろしい"]
    },
    {
        title: "壊れた",
        words: ["こわれた", "壊れた"]
    }
];

// =======================================
// 通常称号の検索
// =======================================

function searchNormalTitles(query)
{
    const keyword =
        String(query ?? "")
            .trim()
            .normalize("NFKC")
            .toLowerCase();

    if(!keyword)
    {
        return NORMAL_TITLE_SEARCH_DATA;
    }

    return NORMAL_TITLE_SEARCH_DATA.filter(
        item =>
            item.words.some(
                word =>
                    word.normalize("NFKC")
                        .toLowerCase()
                        .startsWith(keyword)
            )
    );
}
// =======================================
// 通常称号の検索ポップアップ
// =======================================

function openNormalTitleSearch(
    index,
    anchor,
    targetType = "normal"
)
{
    // 既存の検索画面があれば閉じる
    document.getElementById(
        "normalTitleSearchPanel"
    )?.remove();

    const panel =
        document.createElement("div");

    panel.id =
        "normalTitleSearchPanel";

    panel.className =
        "normal-title-search-panel";

    const input =
        document.createElement("input");

    input.type = "text";

    input.className =
        "normal-title-search-input";

    input.placeholder =
        "通常称号を入力";

    input.autocomplete = "off";

    const results =
        document.createElement("div");

    results.className =
        "normal-title-search-results";

    // ===================================
    // 検索結果を更新
    // ===================================

    function updateResults()
    {
        results.replaceChildren();

        const matches =
            searchNormalTitles(
                input.value
            );

        matches.forEach(item =>
        {
            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "normal-title-search-result";

            button.textContent =
                item.title;

            button.addEventListener(
                "click",
                () =>
                {
// ===================================
// 称号を確定
// ===================================

if(targetType === "material")
{
    // 魔造素材の通常称号
    state.materialEquipment.title =
        item.title;

    updateMaterialCalculated();
    updateFixedEquipment();

    panel.remove();

    // 次は宝石改造へ
    focusMaterialEquipmentControl(
        ".fixed-material-gem"
    );
}
else
{
    // 通常装備の通常称号
    state.equipment[index].title =
        item.title;

    updateNormalEquipmentArea();

    panel.remove();

    // 次は装備本体へ
    restoreEquipmentControlFocus(
        index,
        ".normal-equipment-picker"
    );
}
                }
            );

            results.appendChild(button);
        });
    }

    // ===================================
    // キーボード操作
    // ===================================

    input.addEventListener(
        "keydown",
        event =>
        {
            if(
                event.isComposing ||
                event.keyCode === 229
            )
            {
                return;
            }

            if(event.key === "Escape")
            {
                event.preventDefault();

                panel.remove();

if(targetType === "material")
{
    focusMaterialEquipmentControl(
        ".fixed-material-title"
    );
}
else
{
    restoreEquipmentControlFocus(
        index,
        ".normal-equipment-title"
    );
}
                return;
            }
// 空欄Enterで検索画面を閉じる
if(
    event.key === "Enter" &&
    input.value.trim() === ""
)
{
    event.preventDefault();

    panel.remove();

if(targetType === "material")
{
    focusMaterialEquipmentControl(
        ".fixed-material-title"
    );
}
else
{
    restoreEquipmentControlFocus(
        index,
        ".normal-equipment-title"
    );
}
    return;
}
            if(event.key === "Enter")
            {
                const matches =
                    searchNormalTitles(
                        input.value
                    );

                if(matches.length === 1)
                {
                    event.preventDefault();

                    results.querySelector(
                        ".normal-title-search-result"
                    )?.click();
                }
            }
        }
    );

    input.addEventListener(
        "input",
        updateResults
    );

    // ===================================
    // ポップアップを構築
    // ===================================

    panel.append(
        input,
        results
    );

    document.body.appendChild(panel);

    // ===================================
    // 表示位置
    // ===================================

    const rect =
        anchor.getBoundingClientRect();

    panel.style.position = "fixed";

    panel.style.left =
        `${Math.max(8, rect.left)}px`;

    panel.style.top =
        `${Math.min(
            window.innerHeight - 250,
            rect.bottom + 4
        )}px`;

    updateResults();

    if(shouldAutoFocusSearch())
    {
        input.focus({
            preventScroll: true
        });
    }
}
// =======================================
// 魔造素材：指定項目へフォーカス
// =======================================

function focusMaterialEquipmentControl(selector)
{
    if(!shouldAutoFocusSearch())
    {
        return;
    }

    const target =
        document.querySelector(
            `.fixed-equipment-row ${selector}`
        );

    if(
        target &&
        !target.disabled &&
        target.getClientRects().length > 0
    )
    {
        target.focus({
            preventScroll: true
        });
    }
}
function openEquipmentSearch(index, anchor)
{
    // 既存の画面を閉じる
    closeEquipmentSearch();

    const panel =
        document.createElement("div");

    panel.id = "equipmentSearchPanel";
    panel.className = "equipment-search-panel";

    // 現在のモード
    let mode = "search";

    // ===================================
    // モード切り替え
    // ===================================

    const modeArea =
        document.createElement("div");

    modeArea.className =
        "equipment-search-modes";

    const searchModeButton =
        document.createElement("button");

    searchModeButton.type = "button";
    searchModeButton.textContent = "名前検索";

    const categoryModeButton =
        document.createElement("button");

    categoryModeButton.type = "button";
    categoryModeButton.textContent = "装備種から選ぶ";

    modeArea.append(
        searchModeButton,
        categoryModeButton
    );

    // ===================================
    // 名前検索
    // ===================================

    const input =
        document.createElement("input");

    input.type = "text";
    input.placeholder = "装備名で検索";
    input.className = "equipment-search-input";

    // ===================================
    // 分類選択
    // ===================================

    const categoryArea =
        document.createElement("div");

    categoryArea.className =
        "equipment-category-area";

    categoryArea.hidden = true;

    const majorSelect =
        document.createElement("select");

    const minorSelect =
        document.createElement("select");

    majorSelect.className =
        "equipment-category-select";

    minorSelect.className =
        "equipment-category-select";

    categoryArea.append(
        majorSelect,
        minorSelect
    );

    // ===================================
    // 結果一覧
    // ===================================

    const results =
        document.createElement("div");

    results.className =
        "equipment-search-results";
const previewState = {
    selectedId: null
};
    // 装備条件を満たす候補
    function getAvailableItems()
    {
        return searchNormalEquipment("");
    }

    // ===================================
    // 大分類を作成
    // ===================================

    function updateMajorCategories()
    {
        majorSelect.replaceChildren();

        const placeholder =
            new Option("装備種を選択", "");

        majorSelect.appendChild(placeholder);

        const categories =
            [...new Set(
                getAvailableItems().map(
                    item => item.大分類
                ).filter(Boolean)
            )];

        categories.forEach(
            category =>
            {
                majorSelect.add(
                    new Option(category, category)
                );
            }
        );

        majorSelect.value = "";
    }

    // ===================================
    // 小分類を作成
    // ===================================

    function updateMinorCategories()
    {
        minorSelect.replaceChildren();

        minorSelect.add(
            new Option("分類を選択", "")
        );

        const major =
            majorSelect.value;

        minorSelect.disabled = !major;

        if(!major)
        {
            return;
        }

        const categories =
            [...new Set(
                getAvailableItems()
                    .filter(
                        item =>
                            item.大分類 === major
                    )
                    .map(
                        item => item.小分類
                    )
                    .filter(Boolean)
            )];

        categories.forEach(
            category =>
            {
                minorSelect.add(
                    new Option(category, category)
                );
            }
        );

        minorSelect.value = "";
    }

    // ===================================
    // 装備候補を取得
    // ===================================

    function getFilteredItems()
    {
        // 名前検索
        if(mode === "search")
        {
            return searchNormalEquipment(
                input.value
            );
        }

        // 分類検索
        const major =
            majorSelect.value;

        const minor =
            minorSelect.value;

        if(!major || !minor)
        {
            return [];
        }

        return getAvailableItems().filter(
            item =>
                item.大分類 === major &&
                item.小分類 === minor
        );
    }

    // ===================================
    // 候補一覧を生成
    // ===================================

    function updateResults()
    {
        previewState.selectedId = null;
        results.replaceChildren();

        if(
            mode === "category" &&
            (!majorSelect.value || !minorSelect.value)
        )
        {
            results.textContent =
                "装備種と分類を選択してください";

            return;
        }

        const items =
            getFilteredItems();

        const visibleItems =
            items.slice(0, 100);

        if(items.length === 0)
        {
            results.textContent =
                "該当する装備がありません";

            return;
        }

        visibleItems.forEach(
            item =>
            {
                const button =
                    document.createElement("button");

                button.type = "button";

                button.className =
                    "equipment-search-result";

                button.textContent =
                    item.装備名;

                // -----------------------
                // ツールチップ
                // -----------------------

                button.addEventListener(
                    "mouseenter",
                    event =>
                    {
                        showTooltip(
                            {
                                type: "item",
                                id: item.id,
                                name: item.装備名
                            },
                            event.clientX,
                            event.clientY,
                            event.currentTarget
                        );
                    }
                );

                button.addEventListener(
                    "mouseleave",
                    hideTooltip
                );

                // -----------------------
                // 装備を確定
                // -----------------------

button.addEventListener(
    "click",
    event =>
    {
        handleTouchTooltipSelection(
            event,
            item,
            previewState,
() =>
{
    state.equipment[index].itemId =
        item.id;

    closeEquipmentSearch();

    updateNormalEquipmentArea();

// 装備確定後は同じ枠の宝石改造へ
restoreEquipmentControlFocus(
    index,
    ".normal-equipment-gem"
);
}
        );
    }
);

                results.appendChild(button);
            }
        );

        // 候補が100件を超える
        if(items.length > 100)
        {
            const notice =
                document.createElement("div");

            notice.className =
                "equipment-search-notice";

            notice.textContent =
                `候補${items.length}件中、先頭100件を表示しています。`;

            results.appendChild(notice);
        }
    }

    // ===================================
    // モード切り替え処理
    // ===================================

    function setMode(newMode)
    {
        mode = newMode;

        const isSearch =
            mode === "search";

        input.hidden = !isSearch;
        categoryArea.hidden = isSearch;

        searchModeButton.classList.toggle(
            "active",
            isSearch
        );

        categoryModeButton.classList.toggle(
            "active",
            !isSearch
        );

        searchModeButton.setAttribute(
            "aria-pressed",
            String(isSearch)
        );

        categoryModeButton.setAttribute(
            "aria-pressed",
            String(!isSearch)
        );

        hideTooltip();

        if(!isSearch)
        {
            updateMajorCategories();
            updateMinorCategories();
        }

        updateResults();


    }

    searchModeButton.addEventListener(
        "click",
        () => setMode("search")
    );

    categoryModeButton.addEventListener(
        "click",
        () => setMode("category")
    );

    // ===================================
    // 入力変更
    // ===================================

    input.addEventListener(
        "input",
        () =>
        {
            hideTooltip();
            updateResults();
        }
    );
// =======================================
// 装備検索：空欄Enterで閉じる
// =======================================

input.addEventListener(
    "keydown",
    event =>
    {
        if(
            event.key !== "Enter" ||
            event.isComposing ||
            event.keyCode === 229 ||
            input.value.trim() !== ""
        )
        {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        closeEquipmentSearch();

        // 元の装備選択ボタンへ戻る
        if(anchor.isConnected)
        {
            anchor.focus({
                preventScroll: true
            });
        }
    }
);
// =======================================
// 装備検索：キーボード操作
// =======================================

input.addEventListener(
    "keydown",
    event =>
    {
        if(
            event.isComposing ||
            event.keyCode === 229
        )
        {
            return;
        }

        const candidates = [
            ...results.querySelectorAll(
                ".equipment-search-result"
            )
        ];

        if(candidates.length === 0)
        {
            return;
        }

        // 下キー：先頭の候補へ
        if(event.key === "ArrowDown")
        {
            event.preventDefault();

            candidates[0].focus();
            return;
        }

        // 上キー：末尾の候補へ
        if(event.key === "ArrowUp")
        {
            event.preventDefault();

            candidates[
                candidates.length - 1
            ].focus();

            return;
        }

        // Enter：候補が1件なら確定
        if(
            event.key === "Enter" &&
            candidates.length === 1
        )
        {
            event.preventDefault();

            candidates[0].click();
        }
    }
);

// =======================================
// 検索候補内のキーボード操作
// =======================================

results.addEventListener(
    "keydown",
    event =>
    {
        if(
            event.isComposing ||
            event.keyCode === 229
        )
        {
            return;
        }

        const candidates = [
            ...results.querySelectorAll(
                ".equipment-search-result"
            )
        ];

        const currentIndex =
            candidates.indexOf(
                document.activeElement
            );

        if(currentIndex === -1)
        {
            return;
        }

        // 次の候補
        if(event.key === "ArrowDown")
        {
            event.preventDefault();

            const nextIndex =
                Math.min(
                    currentIndex + 1,
                    candidates.length - 1
                );

            candidates[nextIndex].focus();
        }

        // 前の候補
        else if(event.key === "ArrowUp")
        {
            event.preventDefault();

            if(currentIndex === 0)
            {
                input.focus();
            }
            else
            {
                candidates[
                    currentIndex - 1
                ].focus();
            }
        }

        // Enter：現在の候補を確定
        else if(event.key === "Enter")
        {
            event.preventDefault();

            candidates[currentIndex].click();
        }
    }
);
    majorSelect.addEventListener(
        "change",
        () =>
        {
            hideTooltip();
            updateMinorCategories();
            updateResults();
        }
    );

    minorSelect.addEventListener(
        "change",
        () =>
        {
            hideTooltip();
            updateResults();
        }
    );

    // ===================================
    // 装備を外す
    // ===================================

    const clearButton =
        document.createElement("button");

    clearButton.type = "button";
    clearButton.textContent = "装備を外す";

    clearButton.addEventListener(
        "click",
        () =>
        {
            state.equipment[index].itemId = null;

            closeEquipmentSearch();
            updateNormalEquipmentArea();
        }
    );

    // ===================================
    // 閉じる
    // ===================================

    const closeButton =
        document.createElement("button");

    closeButton.type = "button";
    closeButton.textContent = "閉じる";

    closeButton.addEventListener(
        "click",
        () =>
        {
            closeEquipmentSearch();
            anchor.focus();
        }
    );

    const actions =
        document.createElement("div");

    actions.className =
        "equipment-search-actions";

    actions.append(
        clearButton,
        closeButton
    );

    // ===================================
    // 画面へ追加
    // ===================================

    panel.append(
        modeArea,
        input,
        categoryArea,
        results,
        actions
    );

    document.body.appendChild(panel);

// ===================================
// 表示位置・スクロール追従
// ===================================

function positionPanel()
{
    // 元のボタンが削除されていたら閉じる
    if(!anchor.isConnected)
    {
        closeEquipmentSearch();
        return;
    }

    const rect =
        anchor.getBoundingClientRect();

    const panelWidth =
        panel.offsetWidth;

    const panelHeight =
        panel.offsetHeight;

    // -----------------------
    // 横位置
    // -----------------------

    let left = rect.left;

    left = Math.min(
        left,
        window.innerWidth - panelWidth - 8
    );

    left = Math.max(8, left);

    // -----------------------
    // 縦位置
    // -----------------------

    // 基本はボタンの下
    let top = rect.bottom + 4;

    // 下に収まらなければ上に表示
    if(
        top + panelHeight >
        window.innerHeight - 8
    )
    {
        const above =
            rect.top - panelHeight - 4;

        if(above >= 8)
        {
            top = above;
        }
        else
        {
            // 上下とも収まらない場合
            top = Math.max(
                8,
                Math.min(
                    top,
                    window.innerHeight -
                    panelHeight - 8
                )
            );
        }
    }

    panel.style.left =
        `${left}px`;

    panel.style.top =
        `${top}px`;
}

// 初期位置を設定
positionPanel();


// ===================================
// スクロール・画面サイズ変更
// ===================================

// ページ内のスクロールにも対応
window.addEventListener(
    "scroll",
    positionPanel,
    true
);

// ウィンドウサイズ変更
window.addEventListener(
    "resize",
    positionPanel
);


// ===================================
// 枠外クリックで閉じる
// ===================================

function handleOutsideClick(event)
{
    // 検索画面またはツールチップ内なら閉じない
    if(
        isInsideSearchOrTooltip(
            event,
            panel
        )
    )
    {
        return;
    }

    closeEquipmentSearch();
}


document.addEventListener(
    "pointerdown",
    handleOutsideClick,
    true
);


// ===================================
// イベント解除処理
// ===================================

equipmentSearchCleanup = function()
{
    window.removeEventListener(
        "scroll",
        positionPanel,
        true
    );

    window.removeEventListener(
        "resize",
        positionPanel
    );

    document.removeEventListener(
        "pointerdown",
        handleOutsideClick,
        true
    );

    equipmentSearchCleanup = null;
};

    // ===================================
    // Escapeキー
    // ===================================

    panel.addEventListener(
        "keydown",
        event =>
        {
            if(event.key === "Escape")
            {
                closeEquipmentSearch();
                anchor.focus();
            }
        }
    );

// 初期表示
setMode("search");

// PCのみ検索欄へフォーカス
if(shouldAutoFocusSearch())
{
    input.focus({
        preventScroll: true
    });
}
}


// =======================================
// 装備検索画面を閉じる
// =======================================

function closeEquipmentSearch()
{
    // イベントを解除
    if(equipmentSearchCleanup)
    {
        equipmentSearchCleanup();
    }

    // パネルを削除
    document.getElementById(
        "equipmentSearchPanel"
    )?.remove();

    // ツールチップを閉じる
    hideTooltip();
}
// 超レア検索画面のイベント解除用
let superRareSearchCleanup = null;

// =======================================
// 超レア検索画面を閉じる
// =======================================

function closeSuperRareSearch()
{
    if(superRareSearchCleanup)
    {
        superRareSearchCleanup();
    }

    document.getElementById(
        "superRareSearchPanel"
    )?.remove();
}

// =======================================
// 検索対象の装備設定を取得
// =======================================

function getEquipmentSearchTarget(
    index,
    targetType = "normal"
)
{
    if(targetType === "material")
    {
        return state.materialEquipment;
    }

    return state.equipment[index];
}


// =======================================
// 検索結果を反映して画面更新
// =======================================

function refreshEquipmentSearchTarget(
    targetType = "normal"
)
{
    if(targetType === "material")
    {
        updateMaterialCalculated();
        updateFixedEquipment();
        return;
    }

    updateNormalEquipmentArea();
}
// =======================================
// 超レア称号の検索画面
// =======================================

function openSuperRareSearch(
    index,
    anchor,
    targetType = "normal"
)
{
    closeSuperRareSearch();

    const equipment =
        getEquipmentSearchTarget(
            index,
            targetType
        );

    // 他の装備検索画面があれば閉じる
    closeEquipmentSearch();

    const panel =
        document.createElement("div");

    panel.id =
        "superRareSearchPanel";

    panel.className =
        "super-rare-search-panel";

    // ===================================
    // 検索入力欄
    // ===================================

    const input =
        document.createElement("input");

    input.type = "text";

    input.placeholder =
        "超レア称号名で検索";

    input.className =
        "super-rare-search-input";

// 空欄Enterで検索画面を閉じる
input.addEventListener(
    "keydown",
    event =>
    {
        if(
            event.key !== "Enter" ||
            event.isComposing ||
            event.keyCode === 229 ||
            input.value.trim() !== ""
        )
        {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        closeSuperRareSearch();

        if(anchor.isConnected)
        {
            anchor.focus({
                preventScroll: true
            });
        }
    }
);
    
    // ===================================
    // 検索結果
    // ===================================

    const results =
        document.createElement("div");

    results.className =
        "super-rare-search-results";
    
const previewState = {
    selectedId: null
};
    // ===================================
    // 検索結果を更新
    // ===================================

    function updateResults()
    {
previewState.selectedId = null;
hideTooltip();
        results.replaceChildren();

        const items =
            superRareData.filter(
                item =>
                    matchesSuperRareSearch(
                        item,
                        input.value
                    )
            );

        if(items.length === 0)
        {
            results.textContent =
                "該当する超レア称号がありません";

            return;
        }

        items.forEach(
            item =>
            {
                const button =
                    document.createElement("button");

                button.type = "button";

                button.className =
                    "super-rare-search-result";

                button.textContent =
                    item.超レア;

                // 現在選択中の称号
if(
    String(equipment.superRareId) ===
    String(item.id)
)
                {
                    button.classList.add(
                        "selected"
                    );
                }

// -----------------------
// PC：マウスホバーで詳細表示
// -----------------------

button.addEventListener(
    "mouseenter",
    event =>
    {
        showTooltip(
            {
                type: "superRare",
                id: item.id,
                name: item.超レア
            },
            event.clientX,
            event.clientY,
            event.currentTarget
        );
    }
);

button.addEventListener(
    "mouseleave",
    hideTooltip
);

// -----------------------
// 選択確定
// -----------------------

button.addEventListener(
    "click",
    event =>
    {
        handleTouchTooltipSelection(
            event,
            item,
            previewState,
            () =>
            {
equipment.superRareId =
    Number(item.id);

closeSuperRareSearch();

refreshEquipmentSearchTarget(
    targetType
);

// 通常装備では次の入力項目へ
if(targetType === "normal")
{
    focusNextEquipmentControl(
        index,
        ".normal-equipment-super-rare"
    );
}
else if(targetType === "material")
{
    // 魔造素材：次は通常称号
    focusMaterialEquipmentControl(
        ".fixed-material-title"
    );
}
            },
            false,
            "superRare"
        );
    }
);

                results.appendChild(
                    button
                );
            }
        );
    }

    // 入力するたびに検索
    input.addEventListener(
        "input",
        updateResults
    );

    // ===================================
    // 「なし」に戻す
    // ===================================

    const clearButton =
        document.createElement("button");

    clearButton.type = "button";

    clearButton.textContent =
        "超レアなしに戻す";

    clearButton.addEventListener(
        "click",
        () =>
        {
equipment.superRareId = null;

closeSuperRareSearch();

refreshEquipmentSearchTarget(
    targetType
);
        }
    );

    // ===================================
    // 閉じる
    // ===================================

    const closeButton =
        document.createElement("button");

    closeButton.type = "button";

    closeButton.textContent =
        "閉じる";

    closeButton.addEventListener(
        "click",
        closeSuperRareSearch
    );

    const actions =
        document.createElement("div");

    actions.className =
        "super-rare-search-actions";

    actions.append(
        clearButton,
        closeButton
    );

    panel.append(
        input,
        results,
        actions
    );

    document.body.appendChild(panel);

    // ===================================
    // 表示位置
    // ===================================

    function positionPanel()
    {
        if(!anchor.isConnected)
        {
            closeSuperRareSearch();
            return;
        }

        const rect =
            anchor.getBoundingClientRect();

        const panelWidth =
            panel.offsetWidth;

        const panelHeight =
            panel.offsetHeight;

        let left = Math.min(
            rect.left,
            window.innerWidth - panelWidth - 8
        );

        left = Math.max(8, left);

        let top =
            rect.bottom + 4;

        if(
            top + panelHeight >
            window.innerHeight - 8
        )
        {
            const above =
                rect.top - panelHeight - 4;

            if(above >= 8)
            {
                top = above;
            }
            else
            {
                top = Math.max(
                    8,
                    Math.min(
                        top,
                        window.innerHeight -
                        panelHeight - 8
                    )
                );
            }
        }

        panel.style.left =
            `${left}px`;

        panel.style.top =
            `${top}px`;
    }

    // ===================================
    // 枠外クリック
    // ===================================

function handleOutsideClick(event)
{
    if(
        isInsideSearchOrTooltip(
            event,
            panel
        )
    )
    {
        return;
    }

    closeSuperRareSearch();
}

    // ===================================
    // イベント登録
    // ===================================

    window.addEventListener(
        "scroll",
        positionPanel,
        true
    );

    window.addEventListener(
        "resize",
        positionPanel
    );

    document.addEventListener(
        "pointerdown",
        handleOutsideClick,
        true
    );

    // ===================================
    // イベント解除
    // ===================================

    superRareSearchCleanup = function()
    {
        window.removeEventListener(
            "scroll",
            positionPanel,
            true
        );

        window.removeEventListener(
            "resize",
            positionPanel
        );

        document.removeEventListener(
            "pointerdown",
            handleOutsideClick,
            true
        );

        superRareSearchCleanup = null;
    };

    // ===================================
    // Escapeキー
    // ===================================

    panel.addEventListener(
        "keydown",
        event =>
        {
            if(event.key === "Escape")
            {
                closeSuperRareSearch();
                anchor.focus();
            }
        }
    );

// 初期表示
updateResults();

positionPanel();

// キーボード操作
setupSearchKeyboardNavigation(
    input,
    results,
    ".super-rare-search-result"
);

// PCのみ検索欄へフォーカス
if(shouldAutoFocusSearch())
{
    input.focus({
        preventScroll: true
    });
}
}
// 宝石検索画面のイベント解除用
let gemSearchCleanup = null;
// =======================================
// 宝石検索画面を閉じる
// =======================================

function closeGemSearch()
{
    if(gemSearchCleanup)
    {
        gemSearchCleanup();
    }

    document.getElementById(
        "gemSearchPanel"
    )?.remove();

    hideTooltip();
}
// =======================================
// 宝石改造の検索画面
// =======================================

function openGemSearch(
    index,
    anchor,
    targetType = "normal"
)
{
    const equipment =
        getEquipmentSearchTarget(
            index,
            targetType
        );

    // 他の検索画面を閉じる
    closeGemSearch();
    closeSuperRareSearch();
    closeEquipmentSearch();

    const panel =
        document.createElement("div");

    panel.id = "gemSearchPanel";
    panel.className = "gem-search-panel";

    // ===================================
    // 検索入力欄
    // ===================================

    const input =
        document.createElement("input");

    input.type = "text";

    input.placeholder =
        "宝石名で検索";

    input.className =
        "gem-search-input";

// 空欄Enterで検索画面を閉じる
input.addEventListener(
    "keydown",
    event =>
    {
        if(
            event.key !== "Enter" ||
            event.isComposing ||
            event.keyCode === 229 ||
            input.value.trim() !== ""
        )
        {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        closeGemSearch();

        if(anchor.isConnected)
        {
            anchor.focus({
                preventScroll: true
            });
        }
    }
);
    
    // ===================================
    // 検索結果
    // ===================================

    const results =
        document.createElement("div");

    results.className =
        "gem-search-results";

const previewState = {
    selectedId: null
};
    // ===================================
    // 検索結果を更新
    // ===================================

    function updateResults()
    {
        previewState.selectedId = null;
        hideTooltip();

        results.replaceChildren();

        const items =
            searchGemEquipment(input.value);

        if(items.length === 0)
        {
            results.textContent =
                "該当する宝石がありません";

            return;
        }

        items.forEach(
            item =>
            {
                const button =
                    document.createElement("button");

                button.type = "button";

                button.className =
                    "gem-search-result";

                // 宝石名を[]付きで表示
                button.textContent =
                    `[${item.装備名}]`;

                // 現在選択中の宝石
if(
    String(equipment.gemId) ===
    String(item.id)
)
                {
                    button.classList.add(
                        "selected"
                    );
                }

                // -----------------------
                // ツールチップ
                // -----------------------

                button.addEventListener(
                    "mouseenter",
                    event =>
                    {
                        showTooltip(
                            {
                                type: "item",
                                id: item.id,
                                name: item.装備名,
                                gemModification: true
                            },
                            event.clientX,
                            event.clientY,
                            event.currentTarget
                        );
                    }
                );

                button.addEventListener(
                    "mouseleave",
                    hideTooltip
                );

                // -----------------------
                // 宝石を確定
                // -----------------------

button.addEventListener(
    "click",
    event =>
    {
        handleTouchTooltipSelection(
            event,
            item,
            previewState,
            () =>
            {
equipment.gemId =
    Number(item.id);

closeGemSearch();

refreshEquipmentSearchTarget(
    targetType
);

if(targetType === "normal")
{
    // 次の装備枠の超レア称号へ
    const area =
        document.getElementById(
            "normalEquipmentArea"
        );

    const rows = [
        ...area.querySelectorAll(
            ".normal-equipment-row"
        )
    ];

    const nextSuperRare =
        rows[index + 1]?.querySelector(
            ".normal-equipment-super-rare"
        );

    if(
        shouldAutoFocusSearch() &&
        nextSuperRare &&
        !nextSuperRare.disabled
    )
    {
        nextSuperRare.focus({
            preventScroll: true
        });
    }
}
else if(targetType === "material")
{
    // 魔造素材：最後の項目なので宝石欄に戻す
    focusMaterialEquipmentControl(
        ".fixed-material-gem"
    );
}
            },
            true
        );
    }
);

                results.appendChild(button);
            }
        );
    }

    // 入力するたびに検索
    input.addEventListener(
        "input",
        updateResults
    );

    // ===================================
    // 選択解除
    // ===================================

    const clearButton =
        document.createElement("button");

    clearButton.type = "button";
    clearButton.textContent = "なしに戻す";

    clearButton.addEventListener(
        "click",
        () =>
        {
equipment.gemId = null;

closeGemSearch();

refreshEquipmentSearchTarget(
    targetType
);
        }
    );

    // ===================================
    // 閉じるボタン
    // ===================================

    const closeButton =
        document.createElement("button");

    closeButton.type = "button";
    closeButton.textContent = "閉じる";

    closeButton.addEventListener(
        "click",
        () =>
        {
            closeGemSearch();

            if(anchor.isConnected)
            {
                anchor.focus();
            }
        }
    );

    const actions =
        document.createElement("div");

    actions.className =
        "gem-search-actions";

    actions.append(
        clearButton,
        closeButton
    );

    panel.append(
        input,
        results,
        actions
    );

    document.body.appendChild(panel);

    // ===================================
    // 表示位置・スクロール追従
    // ===================================

    function positionPanel()
    {
        if(!anchor.isConnected)
        {
            closeGemSearch();
            return;
        }

        const rect =
            anchor.getBoundingClientRect();

        const panelWidth =
            panel.offsetWidth;

        const panelHeight =
            panel.offsetHeight;

        let left = Math.min(
            rect.left,
            window.innerWidth - panelWidth - 8
        );

        left = Math.max(8, left);

        let top = rect.bottom + 4;

        if(
            top + panelHeight >
            window.innerHeight - 8
        )
        {
            const above =
                rect.top - panelHeight - 4;

            if(above >= 8)
            {
                top = above;
            }
            else
            {
                top = Math.max(
                    8,
                    Math.min(
                        top,
                        window.innerHeight -
                        panelHeight - 8
                    )
                );
            }
        }

        panel.style.left = `${left}px`;
        panel.style.top = `${top}px`;
    }

    // ===================================
    // 枠外クリック
    // ===================================

function handleOutsideClick(event)
{
    if(
        isInsideSearchOrTooltip(
            event,
            panel
        )
    )
    {
        return;
    }

    closeGemSearch();
}

    // ===================================
    // イベント登録
    // ===================================

    window.addEventListener(
        "scroll",
        positionPanel,
        true
    );

    window.addEventListener(
        "resize",
        positionPanel
    );

    document.addEventListener(
        "pointerdown",
        handleOutsideClick,
        true
    );

    // ===================================
    // イベント解除
    // ===================================

    gemSearchCleanup = function()
    {
        window.removeEventListener(
            "scroll",
            positionPanel,
            true
        );

        window.removeEventListener(
            "resize",
            positionPanel
        );

        document.removeEventListener(
            "pointerdown",
            handleOutsideClick,
            true
        );

        gemSearchCleanup = null;
    };

    // ===================================
    // Escapeキー
    // ===================================

    panel.addEventListener(
        "keydown",
        event =>
        {
            if(event.key === "Escape")
            {
                closeGemSearch();

                if(anchor.isConnected)
                {
                    anchor.focus();
                }
            }
        }
    );

// 初期表示
updateResults();

positionPanel();

// キーボード操作
setupSearchKeyboardNavigation(
    input,
    results,
    ".gem-search-result"
);

// PCのみ検索欄へフォーカス
if(shouldAutoFocusSearch())
{
    input.focus({
        preventScroll: true
    });
}
}
// =======================================
// 検索画面・ツールチップ内の判定
// =======================================

function isInsideSearchOrTooltip(
    event,
    panel
)
{
    const target =
        event.target;

    // 検索ポップアップ内
    if(panel.contains(target))
    {
        return true;
    }

    // 装備などのツールチップ
    const tooltip =
        document.getElementById(
            "tooltip"
        );

    if(
        tooltip &&
        tooltip.contains(target)
    )
    {
        return true;
    }

    // スキル詳細ツールチップ
    const skillTooltip =
        document.getElementById(
            "skillTooltip"
        );

    if(
        skillTooltip &&
        skillTooltip.contains(target)
    )
    {
        return true;
    }

    return false;
}
// =======================================
// 装備合計値の詳細パネル
// =======================================

function closeEquipmentDetail()
{
    const panel =
        document.getElementById(
            "equipmentDetailPanel"
        );

    if(!panel)
    {
        return;
    }

    panel._cleanup?.();

    panel.remove();

    document.getElementById(
        "skillTooltip"
    ).style.display = "none";
}

function openEquipmentDetail(
    index,
    anchor,
    overrideCalculated = undefined,
    namePrefix = ""
)
{
    closeEquipmentDetail();

const calculated =
    overrideCalculated === undefined
        ? state.equipmentCalculated[index]
        : overrideCalculated;
    
    const panel =
        document.createElement("div");

    panel.id = "equipmentDetailPanel";
    panel.className =
        "equipment-detail-panel";

    // -----------------------------------
    // 装備が未設定の場合
    // -----------------------------------

    if(!calculated)
    {
        const message =
            document.createElement("p");

        message.textContent =
            "装備を選んでください";

        panel.appendChild(message);
    }
    else
    {
        const item =
            itemData.find(
                x =>
                    String(x.id) ===
                    String(calculated.itemId)
            );

// ===================================
// 装備の完全名称
// ===================================

const title =
    document.createElement("h3");

title.textContent =
    namePrefix +
    (
        calculated.displayName ??
        item?.装備名 ??
        "装備詳細"
    );

panel.appendChild(title);

// ===================================
// 補正後の戦闘能力値を表示
// ===================================

appendCorrectedBattleStatSection(
    calculated,
    panel
);


// ===================================
// 基本能力値の表示用データ
// ===================================

const displayBaseStats = {};

BASE_STATS.forEach(
    statName =>
    {
        displayBaseStats[statName] =
            getEquipmentDisplayValue(
                statName,
                calculated.baseStats[statName]
            );
    }
);

appendStatSection(
    displayBaseStats,
    BASE_STATS,
    "基本能力値補正",
    panel
);


        // -----------------------------------
        // スキル
        // -----------------------------------

        if(calculated.skillIds.length > 0)
        {
            const heading =
                document.createElement("h4");

            heading.textContent = "スキル";

            panel.appendChild(heading);

            calculated.skillIds.forEach(
                id =>
                {
                    const skill =
                        getSkillById(id);

                    if(!skill)
                    {
                        const missing =
                            document.createElement("div");

                        missing.textContent =
                            `スキルID：${id}`;

                        panel.appendChild(missing);
                        return;
                    }

                    const element =
                        createTooltipSkill(
                            skill.スキル名,
                            skill.詳細 ??
                            "詳細情報なし"
                        );

                    panel.appendChild(element);
                }
            );
        }
    }

    // -----------------------------------
    // 閉じるボタン
    // -----------------------------------

    const closeButton =
        document.createElement("button");

    closeButton.type = "button";
    closeButton.textContent = "閉じる";

    closeButton.addEventListener(
        "click",
        closeEquipmentDetail
    );

    panel.appendChild(closeButton);

    document.body.appendChild(panel);

    // -----------------------------------
    // 表示位置
    // -----------------------------------

    function positionPanel()
    {
        if(!anchor.isConnected)
        {
            closeEquipmentDetail();
            return;
        }

        const rect =
            anchor.getBoundingClientRect();

        const panelRect =
            panel.getBoundingClientRect();

        const margin = 8;

        const left =
            Math.max(
                margin,
                Math.min(
                    rect.left,
                    window.innerWidth -
                    panelRect.width -
                    margin
                )
            );

        const below =
            rect.bottom + 4;

        const above =
            rect.top -
            panelRect.height -
            4;

        const top =
            below + panelRect.height <=
                window.innerHeight - margin
                ? below
                : above >= margin
                    ? above
                    : margin;

        panel.style.left = `${left}px`;
        panel.style.top = `${top}px`;
    }

    positionPanel();

    // -----------------------------------
    // 枠外クリック
    // -----------------------------------

    function handleOutside(event)
    {
        const skillTooltip =
            document.getElementById(
                "skillTooltip"
            );

        if(
            panel.contains(event.target) ||
            anchor.contains(event.target) ||
            skillTooltip?.contains(event.target)
        )
        {
            return;
        }

        closeEquipmentDetail();
    }

    document.addEventListener(
        "pointerdown",
        handleOutside,
        true
    );

    window.addEventListener(
        "scroll",
        positionPanel,
        true
    );

    window.addEventListener(
        "resize",
        positionPanel
    );

    // パネル削除時にイベントも解除
    const originalClose =
        closeEquipmentDetail;

    // このパネル用の解除処理を保持
    panel._cleanup = () =>
    {
        document.removeEventListener(
            "pointerdown",
            handleOutside,
            true
        );

        window.removeEventListener(
            "scroll",
            positionPanel,
            true
        );

        window.removeEventListener(
            "resize",
            positionPanel
        );
    };
}
// =======================================
// 装備倍率一覧を表示
// =======================================

function createEquipmentMultiplierArea()
{
    const area =
        document.createElement("div");

    area.className =
        "equipment-multiplier-area";


    // -----------------------------------
    // 倍率一覧
    // -----------------------------------

    const list =
        document.createElement("div");

    list.className =
        "equipment-multiplier-list";

// 表示対象に「種族専用」を追加
const displayTargets = [
    ...EQUIPMENT_MULTIPLIER_TARGETS,
    "種族専用"
];

displayTargets.forEach(
    target =>
    {
        // 種族専用にはその他倍率を使用
        const multiplierKey =
            target === "種族専用"
                ? "その他倍率"
                : target;

        const multiplier =
            state.equipmentMultipliers[multiplierKey] ?? 1;

            const row =
                document.createElement("div");

            row.className =
                "equipment-multiplier-item";

            // 装備分類名
            const name =
                document.createElement("span");

            name.className =
                "equipment-multiplier-name";

            name.textContent =
                target.replace("倍率", "");

            // 倍率
            const value =
                document.createElement("span");

            value.className =
                "equipment-multiplier-value";

            value.textContent =
                `${formatMultiplierDisplay(multiplier)}倍`;

            // 1倍以外を強調
            if(multiplier !== 1)
            {
                row.classList.add(
                    "equipment-multiplier-modified"
                );
            }

const skillButton =
    createSkillReverseButton(
        target,
        () =>
            getSkillsByEffectTarget(
                target === "種族専用"
                    ? "その他倍率"
                    : target
            )
    );

row.append(
    name,
    value,
    skillButton
);

            list.appendChild(row);
        }
    );

// =======================================
// 装備分類別倍率
// =======================================

// =======================================
// 装備倍率の折り畳み
// =======================================

const equipmentMultiplierHeading =
    document.createElement("h4");

equipmentMultiplierHeading.className =
    "collapsible-heading";

equipmentMultiplierHeading.textContent =
    "装備倍率";

const equipmentMultiplierButton =
    document.createElement("button");

equipmentMultiplierButton.type = "button";
equipmentMultiplierButton.className =
    "section-toggle-button";

equipmentMultiplierButton.textContent = "▼";

equipmentMultiplierHeading.appendChild(
    equipmentMultiplierButton
);

const equipmentMultiplierContent =
    document.createElement("div");

equipmentMultiplierContent.id =
    "equipmentMultiplierContent";

equipmentMultiplierContent.appendChild(
    list
);

area.append(
    equipmentMultiplierHeading,
    equipmentMultiplierContent
);

// =======================================
// アイテムステータス倍率
// =======================================

// 見出し
const statHeading =
    document.createElement("h4");

statHeading.textContent =
    "アイテムステータス倍率";

statHeading.className =
    "item-stat-multiplier-heading";


// =======================================
// 倍率一覧
// =======================================

const statList =
    document.createElement("div");

statList.className =
    "equipment-multiplier-list";

ITEM_STAT_MULTIPLIER_TARGETS.forEach(
    statName =>
    {
        const multiplier =
            state.itemStatMultipliers[statName] ?? 1;

        const row =
            document.createElement("div");

        row.className =
            "equipment-multiplier-item";

        // -----------------------
        // 能力値名
        // -----------------------

        const name =
            document.createElement("span");

        name.className =
            "equipment-multiplier-name";

        name.textContent =
            statName;

        // -----------------------
        // 倍率
        // -----------------------

        const value =
            document.createElement("span");

        value.className =
            "equipment-multiplier-value";

        value.textContent =
            `${multiplier}倍`;

        // -----------------------
        // 1倍以外を強調
        // -----------------------

        if(multiplier !== 1)
        {
            row.classList.add(
                "equipment-multiplier-modified"
            );
        }

const skillButton =
    createSkillReverseButton(
        `アイテム${statName}`,
        () =>
            getSkillsByEffectTarget(
                statName,
                "アイテムステータス倍率"
            )
    );

row.append(
    name,
    value,
    skillButton
);

        statList.appendChild(row);
    }
);

// =======================================
// アイテムステータス倍率の折り畳み
// =======================================

statHeading.classList.add(
    "collapsible-heading"
);

const statButton =
    document.createElement("button");

statButton.type = "button";
statButton.className =
    "section-toggle-button";

statButton.textContent = "▼";

statHeading.appendChild(statButton);

const statContent =
    document.createElement("div");

statContent.id =
    "itemStatMultiplierContent";

statContent.appendChild(statList);

area.append(
    statHeading,
    statContent
);

return area;
}
// =======================================
// 倍率欄の折り畳み状態
// =======================================
const multiplierCollapseState = {
    equipmentMultiplierContent: false,
    itemStatMultiplierContent: false
};
// =======================================
// 倍率欄の折り畳み状態を維持
// =======================================
function initializeMultiplierCollapsing()
{
    const settings = [
        [
            "equipmentMultiplierContent",
            "装備倍率"
        ],
        [
            "itemStatMultiplierContent",
            "アイテムステータス倍率"
        ]
    ];

    settings.forEach(([id, label]) =>
    {
        const content =
            document.getElementById(id);

        if(!content)
        {
            return;
        }

        const heading =
            content.previousElementSibling;

        const button =
            heading?.querySelector(
                ".section-toggle-button"
            );

        if(!button)
        {
            return;
        }

        // ===================================
        // 前回の開閉状態を復元
        // ===================================
        const collapsed =
            multiplierCollapseState[id];

        content.classList.toggle(
            "section-collapsed",
            collapsed
        );

        button.textContent =
            collapsed ? "▶" : "▼";

        button.setAttribute(
            "aria-expanded",
            String(!collapsed)
        );

        button.setAttribute(
            "aria-label",
            collapsed
                ? `${label}を展開する`
                : `${label}を折り畳む`
        );

        // ===================================
        // 開閉時に状態を保存
        // ===================================
        button.addEventListener(
            "click",
            () =>
            {
                const nextCollapsed =
                    !multiplierCollapseState[id];

                multiplierCollapseState[id] =
                    nextCollapsed;

                content.classList.toggle(
                    "section-collapsed",
                    nextCollapsed
                );

                button.textContent =
                    nextCollapsed ? "▶" : "▼";

                button.setAttribute(
                    "aria-expanded",
                    String(!nextCollapsed)
                );

                button.setAttribute(
                    "aria-label",
                    nextCollapsed
                        ? `${label}を展開する`
                        : `${label}を折り畳む`
                );
            }
        );
    });
}
// =======================================
// 装備の大分類に対応する倍率（共通計算）
// =======================================

function getEquipmentCategoryMultiplierFromValues(
    item,
    equipmentMultipliers
)
{
    if(!item)
    {
        return 1;
    }

    const target =
        item.大分類 === "種族専用"
            ? "その他倍率"
            : `${item.大分類}倍率`;

    return (
        equipmentMultipliers?.[target] ?? 1
    );
}

// =======================================
// 現在の装備種別倍率
// =======================================

function getEquipmentCategoryMultiplier(item)
{
    return getEquipmentCategoryMultiplierFromValues(
        item,
        state.equipmentMultipliers
    );
}
// =======================================
// 装備攻撃回数専用の丸め処理
// =======================================

function roundEquipmentAttackCount(value)
{
    if(!Number.isFinite(value))
    {
        return 0;
    }

    // 0以上は従来どおり五捨五超入
    if(value >= 0)
    {
        return roundHalfDown(value, 0);
    }

    // -0.5だけは0
    if(
        Math.abs(value + 0.5) < 1e-9
    )
    {
        return 0;
    }

    // その他の負数は四捨五入
    // .5は絶対値が大きくなる方向
    return -Math.round(
        Math.abs(value)
    );
}
// =======================================
// 装備1件の戦闘能力値を補正
// =======================================

function calculateCorrectedBattleStats(
    calculated,
    penaltyMultiplier = 1,
    sourceItem = null,
    context = null
)
{
    if(!calculated)
    {
        return;
    }

const item =
    sourceItem ??
    itemData.find(
        x =>
            String(x.id) ===
            String(calculated.itemId)
    );

    if(!item)
    {
        return;
    }

    // -----------------------------------
    // 装備倍率
    // -----------------------------------

const equipmentMultiplier =
    getEquipmentCategoryMultiplierFromValues(
        item,
        context?.equipmentMultipliers ??
            state.equipmentMultipliers
    );

    // -----------------------------------
    // 保存先
    // -----------------------------------

    calculated.correctedBattleStats = {};
    calculated.battleStatFactors = {};

    // ===================================
    // 各戦闘能力値
    // ===================================

    BATTLE_STATS.forEach(
        statName =>
        {
            const before =
                calculated.battleStats[statName] ?? 0;

const statMultiplier =
    (
        context?.itemStatMultipliers ??
        state.itemStatMultipliers
    )?.[statName] ?? 1;
            
            let factor = 1;
            let after = before;
// ===================================
// 命中精度：[戦術]斧銃技師
// ===================================

if(statName === "命中精度")
{
    factor =
        penaltyMultiplier *
        equipmentMultiplier *
        statMultiplier;

    const activeIds =
        context?.activeSkillIds ??
        state.activeSkillIds;

    const hasAxeGunEngineer =
        (activeIds ?? []).some(
            id => Number(id) === 11109
        );

    // スキル有効時は負の命中精度を反転
    const adjustedBefore =
        hasAxeGunEngineer
            ? Math.abs(before)
            : before;

    after =
        normalizeCalculatedNumber(
            adjustedBefore * factor
        );
}
            // ===================================
            // 攻撃回数
            // ===================================

else if(statName === "攻撃回数")
            {
                factor =
                    penaltyMultiplier *
                    equipmentMultiplier;

after =
    roundEquipmentAttackCount(
        before * factor
    );
            }

            // ===================================
            // 必殺率
            // ===================================

            else if(statName === "必殺率")
            {
                // マイナスなら倍率の逆数
                factor =
                    before < 0 &&
                    statMultiplier !== 0
                        ? 1 / statMultiplier
                        : statMultiplier;

                // 補正後値は途中で丸めない
                after =
                    normalizeCalculatedNumber(
                        before * factor
                    );
            }

            // ===================================
            // 追加ダメージ
            // ===================================

            else if(statName === "追加ダメージ")
            {
                // 今回は補正対象外
                factor = 1;
                after = before;
            }

            // ===================================
            // 最大HP
            // ===================================

            else if(statName === "最大HP")
            {
                factor =
                    penaltyMultiplier *
                    equipmentMultiplier *
                    statMultiplier;

                after =
                    roundHalfUp(
                        before * factor,
                        0
                    );
            }

            // ===================================
            // その他の戦闘能力値
            // ===================================

            else
            {
                factor =
                    penaltyMultiplier *
                    equipmentMultiplier *
                    statMultiplier;

                after =
                    normalizeCalculatedNumber(
                        before * factor
                    );
            }

            // -----------------------------------
            // 結果を保存
            // -----------------------------------

            calculated.correctedBattleStats[
                statName
            ] = after;

            calculated.battleStatFactors[
                statName
            ] =
                normalizeCalculatedNumber(
                    factor
                );
        }
    );
}
// =======================================
// 通常装備全体の補正を独立計算
// =======================================

function calculateCorrectedEquipmentFromContext(
    context
)
{
    if(!context)
    {
        return;
    }

    context.equipmentCalculated.forEach(
        (calculated, index) =>
        {
            if(!calculated)
            {
                return;
            }

            const penalty =
                getEquipmentPenaltyFromContext(
                    index,
                    context
                );

            const penaltyMultiplier =
                penalty == null
                    ? 1
                    : penalty / 100;

            calculateCorrectedBattleStats(
                calculated,
                penaltyMultiplier,
                null,
                context
            );
        }
    );
}

// =======================================
// 全装備の補正後値を更新
// =======================================

function updateCorrectedEquipmentStats()
{
const performanceStart = performance.now();

try
{
    // ===================================
    // 通常装備
    // ===================================

    state.equipmentCalculated.forEach(
        (calculated, index) =>
        {
            if(!calculated)
            {
                return;
            }

            // 装備数ペナルティ
            const penalty =
                getEquipmentPenalty(index);

            const penaltyMultiplier =
                penalty == null
                    ? 1
                    : penalty / 100;

            calculateCorrectedBattleStats(
                calculated,
                penaltyMultiplier
            );
        }
    );

measurePerformance(
    "固有装備能力値補正",
    () => updateCorrectedFixedEquipmentStats()
);

measurePerformance(
    "基本能力値補正集計",
    () => updateEquipmentBaseStatBonuses()
);

measurePerformance(
    "基本能力値表示",
    () => updateBaseStatBonusDisplays()
);

measurePerformance(
    "装備戦闘能力値集計",
    () => updateEquipmentBattleStats()
);

measurePerformance(
    "キャラクター基本情報表示",
    () => requestCharacterBasicOutputUpdate()
);
}
finally
{
    recordPerformanceTime(
        "装備能力値補正",
        performance.now() - performanceStart
    );
}
}
// =======================================
// 小数を最低1桁表示
// =======================================

function formatOneDecimal(value)
{
    const number =
        normalizeCalculatedNumber(value);

    return number.toFixed(1);
}


// =======================================
// 必殺率の数値表示
// =======================================

function formatCriticalRate(value)
{
    // 小数第2位で四捨五入
    const rounded =
        roundHalfUp(value, 1);

    // 必ず小数第1位まで表示
    return formatOneDecimal(rounded);
}


// =======================================
// 戦闘能力値の表示用数値
// =======================================

function formatBattleStatValue(
    statName,
    value,
    isBefore = false
)
{
    // 攻撃回数
    if(statName === "攻撃回数")
    {
        return isBefore
            ? formatOneDecimal(
                roundHalfDown(value, 1)
            )
            : String(value);
    }

    // 必殺率
    if(statName === "必殺率")
    {
        return formatCriticalRate(value);
    }

    // 最大HP・その他
    return String(
        roundHalfUp(value, 0)
    );
}
// =======================================
// 補正後の戦闘能力値を表示
// =======================================

function appendCorrectedBattleStatSection(
    calculated,
    panel
)
{
    const elements = [];

    BATTLE_STATS.forEach(
        statName =>
        {
            const before =
                calculated.battleStats?.[
                    statName
                ] ?? 0;

            const after =
                calculated.correctedBattleStats?.[
                    statName
                ] ?? before;

            const factor =
                calculated.battleStatFactors?.[
                    statName
                ] ?? 1;

            // 両方0なら表示しない
            if(before === 0 && after === 0)
            {
                return;
            }

            // -----------------------------------
            // 数値を文字列に変換
            // -----------------------------------

            const beforeText =
                formatBattleStatValue(
                    statName,
                    before,
                    true
                );

            const afterText =
                formatBattleStatValue(
                    statName,
                    after,
                    false
                );

            // -----------------------------------
            // 補正前後の表示
            // -----------------------------------

            let valueText;

            // 攻撃回数は常に両方表示
            if(statName === "攻撃回数")
            {
                valueText =
                    `${afterText}(${beforeText})`;
            }

            // 補正倍率が1倍
            else if(factor === 1)
            {
                valueText = afterText;
            }

            // 補正あり
            else
            {
                valueText =
                    `${afterText}(${beforeText})`;
            }

            // -----------------------------------
            // 必殺率の%表示
            // -----------------------------------

            if(statName === "必殺率")
            {
                valueText += "%";
            }

            // -----------------------------------
            // プラス記号
            // -----------------------------------

            if(after > 0)
            {
                valueText = "+" + valueText;
            }

            // -----------------------------------
            // 表示要素
            // -----------------------------------

            const div =
                document.createElement("div");

            div.textContent =
                `${statName}${valueText}`;

            elements.push(div);
        }
    );

    if(elements.length === 0)
    {
        return;
    }

    const heading =
        document.createElement("h4");

    heading.textContent = "戦闘能力値";

    panel.appendChild(heading);

    elements.forEach(
        element =>
        {
            panel.appendChild(element);
        }
    );
}
// =======================================
// 固有装備の補正後値を独立計算
// =======================================

function calculateCorrectedFixedEquipmentFromContext(
    context
)
{
    if(!context)
    {
        return;
    }

    (context.fixedEquipment ?? []).forEach(
        equipment =>
        {
            const key =
                getFixedEquipmentKey(
                    equipment
                );

            const calculated =
                context.fixedEquipmentCalculated?.[
                    key
                ];

            if(!calculated)
            {
                return;
            }

            let sourceItem = null;

            // ゴーレム改造は専用データを使用
            if(equipment.type === "golem")
            {
                sourceItem =
                    golemModData.find(
                        x =>
                            String(x.id) ===
                            String(equipment.id)
                    );
            }

            // 固有装備には装備数ペナルティなし
            calculateCorrectedBattleStats(
                calculated,
                1,
                sourceItem,
                context
            );
        }
    );
}
// =======================================
// 固有装備の補正後値を更新
// =======================================

function updateCorrectedFixedEquipmentStats()
{
    // ===================================
    // 魔造素材の計算結果を最新化
    // ===================================

    updateMaterialCalculated();

    // ===================================
    // 固有装備の計算結果を最新化
    // ===================================

    updateFixedEquipmentCalculated();

    (state.fixedEquipment ?? []).forEach(
        equipment =>
        {
            const key =
                getFixedEquipmentKey(equipment);

            const calculated =
                state.fixedEquipmentCalculated[key];

            if(!calculated)
            {
                return;
            }

            let sourceItem = null;

            if(equipment.type === "golem")
            {
                sourceItem =
                    golemModData.find(
                        x =>
                            String(x.id) ===
                            String(equipment.id)
                    );
            }

            // 固有装備はペナルティなし
            calculateCorrectedBattleStats(
                calculated,
                1,
                sourceItem
            );
        }
    );
}
// =======================================
// 装備戦闘能力値を独立集計
// =======================================

function calculateEquipmentBattleStatsFromContext(
    context
)
{
    const totals = {};

    BATTLE_STATS.forEach(
        statName =>
        {
            totals[statName] = 0;
        }
    );

    let isUnarmed = true;

    function addEquipment(calculated)
    {
        if(!calculated)
        {
            return;
        }

        const attack =
            Number(
                calculated.battleStats?.[
                    "攻撃力"
                ]
            ) || 0;

        if(attack !== 0)
        {
            isUnarmed = false;
        }

        BATTLE_STATS.forEach(
            statName =>
            {
                const value =
                    Number(
                        calculated.correctedBattleStats?.[
                            statName
                        ]
                    );

                if(!Number.isFinite(value))
                {
                    return;
                }

                totals[statName] += value;
            }
        );
    }

    // 固有装備
    (context.fixedEquipment ?? []).forEach(
        equipment =>
        {
            const key =
                getFixedEquipmentKey(
                    equipment
                );

            addEquipment(
                context.fixedEquipmentCalculated?.[
                    key
                ]
            );
        }
    );

    // 通常装備
    (context.equipmentCalculated ?? []).forEach(
        (calculated, index) =>
        {
            if(
                !isNormalEquipmentEffectiveForContext(
                    index,
                    context
                )
            )
            {
                return;
            }

            addEquipment(calculated);
        }
    );

    BATTLE_STATS.forEach(
        statName =>
        {
            totals[statName] =
                normalizeCalculatedNumber(
                    totals[statName]
                );
        }
    );

    return {
        battleStats: totals,
        isUnarmed
    };
}

// =======================================
// 現在の装備戦闘能力値を集計
// =======================================

function calculateEquipmentBattleStats()
{
    return calculateEquipmentBattleStatsFromContext({
        fixedEquipment:
            state.fixedEquipment,

        fixedEquipmentCalculated:
            state.fixedEquipmentCalculated,

        equipment:
            state.equipment,

        equipmentCalculated:
            state.equipmentCalculated,

        equipmentSlots:
            state.equipmentSlots,

        character:
            getCurrentEquipmentCharacter()
    });
}
// =======================================
// 装備戦闘能力値の集計結果を更新
// =======================================

function updateEquipmentBattleStats()
{
    const result =
        calculateEquipmentBattleStats();

    state.equipmentBattleStats =
        result.battleStats;

    state.isUnarmed =
        result.isUnarmed;
}
// =======================================
// 装備による基本能力値補正を独立集計
// =======================================

function calculateEquipmentBaseStatBonusesFromContext(
    context
)
{
    const totals = {};

    BASE_STATS.forEach(
        statName =>
        {
            totals[statName] = 0;
        }
    );

    function addEquipment(calculated)
    {
        if(!calculated?.baseStats)
        {
            return;
        }

        BASE_STATS.forEach(
            statName =>
            {
                const value =
                    Number(
                        calculated.baseStats[
                            statName
                        ]
                    );

                if(!Number.isFinite(value))
                {
                    return;
                }

                totals[statName] += value;
            }
        );
    }

    // 固有装備
    (context.fixedEquipment ?? []).forEach(
        equipment =>
        {
            const key =
                getFixedEquipmentKey(
                    equipment
                );

            addEquipment(
                context.fixedEquipmentCalculated?.[
                    key
                ]
            );
        }
    );

    // 通常装備
    (context.equipmentCalculated ?? []).forEach(
        (calculated, index) =>
        {
            if(
                !isNormalEquipmentEffectiveForContext(
                    index,
                    context
                )
            )
            {
                return;
            }

            addEquipment(calculated);
        }
    );

    const result = {};

    BASE_STATS.forEach(
        statName =>
        {
            const total =
                normalizeCalculatedNumber(
                    totals[statName]
                );

            const applied =
                Math.max(
                    -10,
                    Math.min(10, total)
                );

            result[statName] = {
                total,
                applied
            };
        }
    );

    return result;
}

// =======================================
// 現在の装備による基本能力値補正
// =======================================

function calculateEquipmentBaseStatBonuses()
{
    return calculateEquipmentBaseStatBonusesFromContext({
        fixedEquipment:
            state.fixedEquipment,

        fixedEquipmentCalculated:
            state.fixedEquipmentCalculated,

        equipment:
            state.equipment,

        equipmentCalculated:
            state.equipmentCalculated,

        equipmentSlots:
            state.equipmentSlots,

        character:
            getCurrentEquipmentCharacter()
    });
}
// =======================================
// 基本能力値補正を更新
// =======================================

function updateEquipmentBaseStatBonuses()
{
    state.equipmentBaseStatBonuses =
        calculateEquipmentBaseStatBonuses();
}
// =======================================
// 基本能力値の装備補正表示を生成
// =======================================

function createBaseStatBonusDisplays()
{
    const settings = [
        ["strengthSelect", "力"],
        ["intelligenceSelect", "知恵"],
        ["spiritSelect", "精神"],
        ["vitalitySelect", "体力"],
        ["agilitySelect", "敏捷"],
        ["luckSelect", "運"]
    ];

    settings.forEach(
        ([selectId, statName]) =>
        {
            const select =
                document.getElementById(selectId);

            if(!select)
            {
                return;
            }

            // 二重生成を防止
            if(
                select.parentElement?.classList.contains(
                    "base-stat-input-group"
                )
            )
            {
                return;
            }

            // この入力欄専用の横並び領域
            const group =
                document.createElement("div");

            group.className =
                "base-stat-input-group";

            // 元の場所にグループを挿入
            select.parentNode.insertBefore(
                group,
                select
            );

            // セレクトボックスを移動
            group.appendChild(select);

            // 補正値の表示領域
            const bonus =
                document.createElement("span");

            bonus.className =
                "base-stat-bonus";

            bonus.dataset.stat =
                statName;

            group.appendChild(bonus);
// =======================================
// ラベルと入力欄を1行にまとめる
// =======================================

// 入力欄の直前にあるラベル
const label =
    group.previousElementSibling;

// ラベルが存在する場合のみ処理
if(
    label &&
    label.tagName === "LABEL"
)
{
    // 専用の行を作成
    const row =
        document.createElement("div");

    row.className =
        "base-stat-row";

    // ラベルの位置に行を挿入
    label.parentNode.insertBefore(
        row,
        label
    );

    // ラベルと入力欄を移動
    row.appendChild(label);
    row.appendChild(group);
}
        }
    );

    updateBaseStatBonusDisplays();
}
// =======================================
// 基本能力値の補正表示を更新
// =======================================

function updateBaseStatBonusDisplays()
{
    BASE_STATS.forEach(
        statName =>
        {
            const element =
                document.querySelector(
                    `.base-stat-bonus[data-stat="${statName}"]`
                );

            if(!element)
            {
                return;
            }

            const bonus =
                state.equipmentBaseStatBonuses?.[
                    statName
                ] ?? {
                    total: 0,
                    applied: 0
                };

            const applied =
                bonus.applied;

            const total =
                bonus.total;

            // 表示を初期化
            element.replaceChildren();

            // ===================================
            // 適用値
            // ===================================

            const appliedSpan =
                document.createElement("span");

            appliedSpan.className =
                "base-stat-bonus-applied";

            appliedSpan.textContent =
                applied > 0
                    ? `+${applied}`
                    : String(applied);

            element.appendChild(
                appliedSpan
            );

            // ===================================
            // 上限を超えた場合
            // ===================================

            if(total !== applied)
            {
                const actualSpan =
                    document.createElement("span");

                actualSpan.className =
                    "base-stat-bonus-actual";

                const totalText =
                    total > 0
                        ? `+${total}`
                        : String(total);

                actualSpan.textContent =
                    `(${totalText})`;

                element.appendChild(
                    actualSpan
                );
            }
        }
    );
}
// =======================================
// 出力更新の重複予約を防止
// =======================================

let characterOutputUpdateFrame = null;

function requestCharacterBasicOutputUpdate()
{
    if(characterOutputUpdateFrame !== null)
    {
        return;
    }

    characterOutputUpdateFrame =
        requestAnimationFrame(
            () =>
            {
                characterOutputUpdateFrame = null;

                updateCharacterBasicOutput();
            }
        );
}
// =======================================
// 出力タブ：各項目の更新・処理時間計測
// =======================================

function updateCharacterBasicOutput()
{
beginSavedContextCache();

try
{

    measurePerformance(
        "出力：行動率",
        () => updateOutputActionRates()
    );

    measurePerformance(
        "出力：基本能力値",
        () => updateOutputBaseStats()
    );

    measurePerformance(
        "出力：最大HP",
        () => updateMaxHPOutput()
    );

    measurePerformance(
        "出力：攻撃力",
        () => updateAttackPowerOutput()
    );

    measurePerformance(
        "出力：命中精度",
        () => updateAccuracyOutput()
    );

    measurePerformance(
        "出力：攻撃回数",
        () => updateAttackCountOutput()
    );

    measurePerformance(
        "出力：必殺率",
        () => updateCriticalRateOutput()
    );

    measurePerformance(
        "出力：防御力",
        () => updateDefenseOutput()
    );

    measurePerformance(
        "出力：回避能力",
        () => updateEvasionOutput()
    );

    measurePerformance(
        "出力：魔法攻撃力",
        () => updateMagicAttackOutput()
    );

    measurePerformance(
        "出力：魔法回復量",
        () => updateMagicHealingOutput()
    );

    measurePerformance(
        "出力：魔法防御力",
        () => updateMagicDefenseOutput()
    );

    measurePerformance(
        "出力：罠解除能力",
        () => updateTrapDisarmOutput()
    );

    measurePerformance(
        "出力：追加ダメージ",
        () => updateAdditionalDamageOutput()
    );
}
finally
{
    endSavedContextCache();
}
}
// =======================================
// 行動率の表示
// =======================================

function updateOutputActionRates()
{
    const area =
        document.getElementById(
            "outputActionRates"
        );

    if(!area) return;

    const settings = [
        ["attackActionRate", "攻撃行動率", 0, 100],
        ["priestMagicRate", "僧侶魔法使用率", 0, 100],
        ["mageMagicRate", "魔法使い魔法使用率", 0, 100],
        ["dragonBreathRate", "ドラゴンブレス使用率", 30, 70]
    ];

    area.replaceChildren();

    settings.forEach(
        ([key, label, min, max]) =>
        {
            const value =
                Number(state[key]) || 0;

            const percent =
                Math.max(
                    0,
                    Math.min(
                        100,
                        (value - min) /
                        (max - min) * 100
                    )
                );

            const row =
                document.createElement("div");

            row.className =
                "output-action-row";

            const name =
                document.createElement("span");

            name.className =
                "output-action-label";

            name.textContent = label;

            const bar =
                document.createElement("div");

            bar.className =
                "output-action-bar";

            const fill =
                document.createElement("div");

            fill.className =
                "output-action-fill";

            fill.style.width =
                `${percent}%`;

            bar.appendChild(fill);

            const number =
                document.createElement("span");

            number.className =
                "output-action-value";

            number.textContent =
                `${value}%`;

            row.append(
                name,
                bar,
                number
            );

            area.appendChild(row);
        }
    );
}
// =======================================
// 補正後の基本能力値を独立計算
// =======================================

function calculateBaseStatsFromValues(
    characterData,
    equipmentBaseStatBonuses
)
{
    const settings = [
        ["strength", "力"],
        ["intelligence", "知恵"],
        ["spirit", "精神"],
        ["vitality", "体力"],
        ["agility", "敏捷"],
        ["luck", "運"]
    ];

    const result = {};

    settings.forEach(
        ([key, name]) =>
        {
            const input =
                Number(
                    characterData?.[key]
                ) || 0;

            const applied =
                Number(
                    equipmentBaseStatBonuses?.[
                        name
                    ]?.applied
                ) || 0;

            result[name] =
                Math.max(
                    1,
                    input + applied
                );
        }
    );

    return result;
}
// =======================================
// 現在の補正後基本能力値を更新
// =======================================

function updateCalculatedBaseStats()
{
    state.calculatedBaseStats =
        calculateBaseStatsFromValues(
            state,
            state.equipmentBaseStatBonuses
        );
}
// =======================================
// 追加ダメージ：力依存倍率
// =======================================

function calculateStrengthAdditionalDamageFactor(value)
{
    const strength = Math.max(1, Number(value) || 1);

    if(strength <= 10)
    {
        return 0.04;
    }

    if(strength <= 20)
    {
        return 0.004 * strength;
    }

    if(strength <= 25)
    {
        return 0.008 * (strength - 10);
    }

    if(strength <= 30)
    {
        return 0.024 * (strength - 20);
    }

    if(strength <= 33)
    {
        return 0.040 * (strength - 24);
    }

    return 0.060 * (strength - 27);
}

// =======================================
// 追加ダメージ：敏捷依存倍率
// =======================================

function calculateAgilityAdditionalDamageFactor(value)
{
    const agility = Math.max(1, Number(value) || 1);

    if(agility <= 10)
    {
        return 0.04;
    }

    if(agility <= 15)
    {
        return 0.008 * (agility - 5);
    }

    if(agility <= 25)
    {
        return (
            0.008 * (agility - 5) +
            0.004 * (agility - 15)
        );
    }

    if(agility <= 30)
    {
        return (
            0.008 * (agility - 5) +
            0.004 * (agility - 15) +
            0.004 * (agility - 25)
        );
    }

    return (
        0.008 * (agility - 5) +
        0.004 * (agility - 15) +
        0.004 * (agility - 25) +
        0.008 * (agility - 30)
    );
}
// =======================================
// 攻撃回数：敏捷基本式
// =======================================

function calculateAttackCountAgilityBase(agility)
{
const value = Math.max(
    1,
    Math.min(
        35,
        Number(agility) || 1
    )
);
    if(value <= 20)
    {
        return 20;
    }

    const values = {
        21: 20.84,
        22: 21.74,
        23: 22.72,
        24: 23.80,
        25: 25.00,
        26: 26.34,
        27: 27.82,
        28: 29.46,
        29: 31.26,
        30: 33.33,
        31: 35.70,
        32: 38.48,
        33: 41.68,
        34: 45.52,
        35: 50.00
    };

    return values[value] ?? null;
}
// =======================================
// 攻撃回数：Lv依存式
// =======================================

function calculateAttackCountLevelBase(level)
{
    const value =
        Number(level);

    if(
        !Number.isFinite(value) ||
        value < 1
    )
    {
        return null;
    }

    if(value <= 100)
    {
        return value * 2 / 9;
    }

    if(value <= 171)
    {
        return (
            value * 2 / 13 +
            800 / 117
        );
    }

    return value / 10 + 15;
}
// =======================================
// 戦闘能力値共通：Lv依存式
// =======================================

function calculateBattleStatLevelBase(
    level,
    raceName
)
{
    const lv = Number(level);

    if(
        !Number.isFinite(lv) ||
        lv < 1
    )
    {
        return null;
    }

    // 人間(男)・人間(女)
    const isHuman =
        raceName === "人間(男)" ||
        raceName === "人間(女)";

    // ===================================
    // Lv30以下：全種族共通
    // ===================================

    if(lv <= 30)
    {
        return lv * 0.1;
    }

    // ===================================
    // Lv31～60：全種族共通
    // ===================================

    if(lv <= 60)
    {
        return lv * 0.15 - 1.5;
    }

    // ===================================
    // 人間以外
    // ===================================

    if(!isHuman)
    {
        if(lv <= 80)
        {
            return lv * 0.225 - 6;
        }

        return lv * 0.45 - 24;
    }

    // ===================================
    // 人間
    // ===================================

    if(lv <= 100)
    {
        return lv * 0.225 - 6;
    }

    if(lv <= 150)
    {
        return lv * 0.1125 + 5.25;
    }

    if(lv <= 180)
    {
        return lv * 0.16875 - 3.1875;
    }

    return lv * 0.253125 - 18.375;
}
// =======================================
// 必殺率：最大値の計算
// =======================================

function calculateCriticalRateMaximum(
    activeSkillIds
)
{
    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let baseMaximum = 40;
    let selectedOverwriteSkill = null;
    let addition = 0;

    const overwrittenSkillIds = [];

    // 最大値上書きスキルを抽出
    const overwriteSkills = skillData.filter(
        skill =>
            activeIds.has(Number(skill.id)) &&
            (skill.効果詳細 ?? []).some(
                effect =>
                    effect.対象 === "必殺率最大値" &&
                    effect.修飾タイプ === "上書き"
            )
    );

    // 優先度の高い順に並べる
    overwriteSkills.sort(
        (a, b) =>
            Number(b.優先度) -
            Number(a.優先度)
    );

    if(overwriteSkills.length > 0)
    {
        selectedOverwriteSkill =
            overwriteSkills[0];

        const effect =
            selectedOverwriteSkill.効果詳細.find(
                item =>
                    item.対象 === "必殺率最大値" &&
                    item.修飾タイプ === "上書き"
            );

        baseMaximum =
            Number(effect.効果);

        // 採用されなかった上書きスキル
        overwrittenSkillIds.push(
            ...overwriteSkills
                .slice(1)
                .map(skill => Number(skill.id))
        );
    }

    // 加算スキル
    skillData.forEach(
        skill =>
        {
            if(!activeIds.has(Number(skill.id)))
            {
                return;
            }

            (skill.効果詳細 ?? []).forEach(
                effect =>
                {
                    if(
                        effect.対象 === "必殺率最大値" &&
                        effect.修飾タイプ === "加算"
                    )
                    {
                        const value =
                            Number(effect.効果);

                        if(Number.isFinite(value))
                        {
                            addition += value;
                        }
                    }
                }
            );
        }
    );

    return {
        value: baseMaximum + addition,
        baseMaximum,
        addition,

        selectedOverwriteSkillId:
            selectedOverwriteSkill
                ? Number(selectedOverwriteSkill.id)
                : null,

        overwrittenSkillIds
    };
}
// =======================================
// 戦闘能力値共通：成長スキル倍率
// =======================================

function calculateBattleStatGrowthMultiplier(
    activeSkillIds
)
{
    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let multiplier = 1;

    skillData.forEach(
        skill =>
        {
            // スキル分類は配列
            const categories =
                Array.isArray(skill.スキル分類)
                    ? skill.スキル分類
                    : [skill.スキル分類];

            if(
                !activeIds.has(Number(skill.id)) ||
                !categories.includes("成長スキル")
            )
            {
                return;
            }

            (skill.効果詳細 ?? []).forEach(
                effect =>
                {
                    const value =
                        Number(effect.効果);

                    if(!Number.isFinite(value))
                    {
                        return;
                    }
// 成長倍率に関係する効果だけを採用
if(
    effect.対象 !== "ステータスLv依存式" &&
    effect.対象 !== "ステータスLv依存式[回数含む]"
)
{
    return;
}
                    if(effect.修飾タイプ === "乗算")
                    {
                        multiplier *= value;
                    }
                    else if(
                        effect.修飾タイプ === "除算" &&
                        value !== 0
                    )
                    {
                        multiplier /= value;
                    }
                }
            );
        }
    );

    return multiplier;
}
// =======================================
// 必殺率の独立計算
// =======================================

function calculateCriticalRateFromValues({
    level,
    raceName,
    agility,
    luck,
    jobMultiplier,
    equipmentCriticalRate,
    attackCount,
    activeSkillIds
})
{
    const numbers = [
        level,
        agility,
        luck,
        jobMultiplier,
        equipmentCriticalRate,
        attackCount
    ].map(Number);

    if(
        numbers.some(value => !Number.isFinite(value))
    )
    {
        return null;
    }

    const [
        lv,
        agi,
        luk,
        jobFactor,
        equipmentValue,
        attackCountValue
    ] = numbers;

    const levelBase =
        calculateBattleStatLevelBase(
            lv,
            raceName
        );

    if(!Number.isFinite(levelBase))
    {
        return null;
    }

    const growthMultiplier =
        calculateBattleStatGrowthMultiplier(
            activeSkillIds
        );

    const maximumResult =
        calculateCriticalRateMaximum(
            activeSkillIds
        );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let talentBonus = 0;
    let skillAddition = 0;
    let conversionAddition = 0;

    // ===================================
    // スキル効果を集計
    // ===================================

    skillData.forEach(skill =>
    {
        if(!activeIds.has(Number(skill.id)))
        {
            return;
        }

        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        (skill.効果詳細 ?? []).forEach(effect =>
        {
            const effectValue =
                Number(effect.効果);

            if(!Number.isFinite(effectValue))
            {
                return;
            }

            // 才能・無能による百分率補正
            if(
                categories.includes("才能スキル") &&
                effect.対象 === "必殺率"
            )
            {
                talentBonus += effectValue;
            }

            // 必殺率への直接加算
            else if(
                categories.includes("必殺率") &&
                effect.対象 === "必殺率"
            )
            {
                skillAddition += effectValue;
            }

            // 攻撃回数から必殺率への変換
            else if(
                categories.includes("必殺率への変換") &&
                effect.対象 === "攻撃回数変換"
            )
            {
                conversionAddition +=
                    attackCountValue * effectValue;
            }
        });
    });

    // ===================================
    // 素のステータス
    // ===================================

    const abilityBase =
        Math.max(
            0,
            agi + luk * 2 - 45
        );

    const levelFactor =
        1 +
        levelBase *
        growthMultiplier *
        0.16 *
        jobFactor;

    const talentFactor =
        (100 + talentBonus) / 100;

    const base =
        abilityBase *
        levelFactor *
        talentFactor;

    // ===================================
    // 装備・スキル・変換を加算
    // ===================================

    const beforeRound =
        base +
        equipmentValue +
        skillAddition +
        conversionAddition;

    // 小数点以下四捨五入
    const rawValue =
        Math.round(beforeRound);

    // 最小1、最大値はスキルで変動
    const maximum =
        maximumResult.value;

    const value =
        Math.max(
            1,
            Math.min(
                maximum,
                rawValue
            )
        );

    return {
        value,
        rawValue,
        maximum,

        // 途中結果
        abilityBase,
        levelBase,
        growthMultiplier,
        jobFactor,
        levelFactor,
        talentBonus,
        talentFactor,
        base,
        equipmentValue,
        skillAddition,
        conversionAddition,
        beforeRound,

        // 最大値の内訳
        maximumResult
    };
}
// =======================================
// 罠解除能力の独立計算
// =======================================

function calculateTrapDisarmFromValues({
    level,
    raceName,
    agility,
    luck,
    jobMultiplier,
    equipmentTrapDisarm,
    activeSkillIds
})
{
    const numbers = [
        level,
        agility,
        luck,
        jobMultiplier,
        equipmentTrapDisarm
    ].map(Number);

    if(numbers.some(x => !Number.isFinite(x)))
    {
        return null;
    }

    const [
        lv,
        agi,
        luk,
        jobFactor,
        equipmentValue
    ] = numbers;

    const levelBase =
        calculateBattleStatLevelBase(
            lv,
            raceName
        );

    if(!Number.isFinite(levelBase))
    {
        return null;
    }

    const growthMultiplier =
        calculateBattleStatGrowthMultiplier(
            activeSkillIds
        );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let overwriteValue = null;
    let talentBonus = 0;
    let statMultiplier = 1;

    // ===================================
    // スキル効果を集計
    // ===================================

    skillData.forEach(skill =>
    {
        if(!activeIds.has(Number(skill.id)))
        {
            return;
        }

        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        (skill.効果詳細 ?? []).forEach(effect =>
        {
            if(effect.対象 !== "罠解除能力")
            {
                return;
            }

            const effectValue =
                Number(effect.効果);

            if(!Number.isFinite(effectValue))
            {
                return;
            }

            // 上書きスキル
            if(effect.修飾タイプ === "上書き")
            {
                overwriteValue = effectValue;
            }

            // 才能・無能補正
            else if(categories.includes("才能スキル"))
            {
                talentBonus += effectValue;
            }

            // ステータス倍率
            else if(categories.includes("ステータス倍率"))
            {
                if(effect.修飾タイプ === "乗算")
                {
                    statMultiplier *= effectValue;
                }
                else if(
                    effect.修飾タイプ === "除算" &&
                    effectValue !== 0
                )
                {
                    statMultiplier /= effectValue;
                }
            }
        });
    });

    // ===================================
    // 上書きスキルがある場合
    // ===================================

    if(overwriteValue !== null)
    {
        const rawValue =
            Math.floor(overwriteValue);

        return {
            value: Math.max(1, rawValue),
            rawValue,
            overwritten: true,
            overwriteValue
        };
    }

    // ===================================
    // 通常計算
    // ===================================

    const abilityBase =
        (agi + luk) / 2;

    const levelFactor =
        1 +
        levelBase *
        0.5 *
        jobFactor *
        growthMultiplier;

    const levelPart =
        levelFactor * abilityBase;

    const beforeTalent =
        levelPart +
        abilityBase +
        jobFactor * 50;

    const talentFactor =
        (100 + talentBonus) / 100;

    const afterTalent =
        beforeTalent * talentFactor;

    const beforeMultiplier =
        afterTalent +
        equipmentValue +
        50;

    const beforeFloor =
        beforeMultiplier *
        statMultiplier;

    const rawValue =
        Math.floor(beforeFloor);

    const value =
        Math.max(1, rawValue);

    return {
        value,
        rawValue,
        overwritten: false,

        // 途中結果
        abilityBase,
        levelBase,
        growthMultiplier,
        jobFactor,
        levelFactor,
        levelPart,
        talentBonus,
        talentFactor,
        beforeTalent,
        afterTalent,
        equipmentValue,
        statMultiplier,
        beforeMultiplier,
        beforeFloor
    };
}
// =======================================
// 防御力の独立計算
// =======================================

function calculateDefenseFromValues({
    level,
    raceName,
    vitality,
    jobMultiplier,
    equipmentDefense,
    attackCount,
    activeSkillIds
})
{
    const numbers = [
        level,
        vitality,
        jobMultiplier,
        equipmentDefense,
        attackCount
    ].map(Number);

    if(numbers.some(x => !Number.isFinite(x)))
    {
        return null;
    }

    const [
        lv,
        vit,
        jobFactor,
        equipmentValue,
        attackCountValue
    ] = numbers;

    const levelBase =
        calculateBattleStatLevelBase(
            lv,
            raceName
        );

    if(!Number.isFinite(levelBase))
    {
        return null;
    }

    const growthMultiplier =
        calculateBattleStatGrowthMultiplier(
            activeSkillIds
        );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let talentBonus = 0;
    let skillAddition = 0;
    let conversionAddition = 0;
    let statMultiplier = 1;

    // ===================================
    // スキル効果を集計
    // ===================================

    skillData.forEach(skill =>
    {
        if(!activeIds.has(Number(skill.id)))
        {
            return;
        }

        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        (skill.効果詳細 ?? []).forEach(effect =>
        {
            const effectValue =
                Number(effect.効果);

            if(!Number.isFinite(effectValue))
            {
                return;
            }

            // 才能・無能補正
            if(
                effect.対象 === "防御力" &&
                categories.includes("才能スキル")
            )
            {
                talentBonus += effectValue;
            }

            // ステータス加算
            else if(
                effect.対象 === "防御力" &&
                categories.includes("ステータス加算")
            )
            {
                skillAddition += effectValue;
            }

            // 攻撃回数から防御力への変換
            else if(
                categories.includes("防御への変換") &&
                effect.対象 === "攻撃回数変換"
            )
            {
                conversionAddition +=
                    attackCountValue * effectValue;
            }

            // ステータス倍率
            else if(
                effect.対象 === "防御力" &&
                categories.includes("ステータス倍率")
            )
            {
                if(effect.修飾タイプ === "乗算")
                {
                    statMultiplier *= effectValue;
                }
                else if(
                    effect.修飾タイプ === "除算" &&
                    effectValue !== 0
                )
                {
                    statMultiplier /= effectValue;
                }
            }
        });
    });

    // ===================================
    // 基本値
    // ===================================

    const levelFactor =
        1 +
        levelBase *
        jobFactor *
        growthMultiplier;

    const base =
        levelFactor * vit;

    // ===================================
    // 才能・無能補正
    // ===================================

    const talentFactor =
        (100 + talentBonus) / 100;

    const afterTalent =
        base * talentFactor;

    // ===================================
    // 装備・スキル・変換
    // ===================================

    const beforeMultiplier =
        afterTalent +
        equipmentValue +
        skillAddition +
        conversionAddition;

    // ===================================
    // ステータス倍率
    // ===================================

    const beforeFloor =
        beforeMultiplier *
        statMultiplier;

    // 小数点以下切り捨て
    const rawValue =
        Math.floor(beforeFloor);

    // 下限1
    const value =
        Math.max(1, rawValue);

    return {
        value,
        rawValue,

        // 計算途中
        levelBase,
        growthMultiplier,
        jobFactor,
        levelFactor,
        vitality: vit,
        base,
        talentBonus,
        talentFactor,
        afterTalent,
        equipmentValue,
        skillAddition,
        conversionAddition,
        statMultiplier,
        beforeMultiplier,
        beforeFloor
    };
}
// =======================================
// 回避能力の独立計算
// =======================================

function calculateEvasionFromValues({
    level,
    raceName,
    agility,
    luck,
    jobMultiplier,
    equipmentEvasion,
    attackCount,
    activeSkillIds
})
{
    const numbers = [
        level,
        agility,
        luck,
        jobMultiplier,
        equipmentEvasion,
        attackCount
    ].map(Number);

    if(numbers.some(x => !Number.isFinite(x)))
    {
        return null;
    }

    const [
        lv,
        agi,
        luk,
        jobFactor,
        equipmentValue,
        attackCountValue
    ] = numbers;

    const levelBase =
        calculateBattleStatLevelBase(
            lv,
            raceName
        );

    if(!Number.isFinite(levelBase))
    {
        return null;
    }

    const growthMultiplier =
        calculateBattleStatGrowthMultiplier(
            activeSkillIds
        );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let talentBonus = 0;
    let skillAddition = 0;
    let conversionAddition = 0;
    let statMultiplier = 1;

    // ===================================
    // スキル効果を集計
    // ===================================

    skillData.forEach(skill =>
    {
        if(!activeIds.has(Number(skill.id)))
        {
            return;
        }

        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        (skill.効果詳細 ?? []).forEach(effect =>
        {
            const effectValue =
                Number(effect.効果);

            if(!Number.isFinite(effectValue))
            {
                return;
            }

            // 才能・無能補正
            if(
                effect.対象 === "回避能力" &&
                categories.includes("才能スキル")
            )
            {
                talentBonus += effectValue;
            }

            // ステータス加算
            else if(
                effect.対象 === "回避能力" &&
                categories.includes("ステータス加算")
            )
            {
                skillAddition += effectValue;
            }

            // 攻撃回数から回避能力への変換
            else if(
                categories.includes("回避への変換") &&
                effect.対象 === "攻撃回数変換"
            )
            {
                conversionAddition +=
                    attackCountValue * effectValue;
            }

            // ステータス倍率
            else if(
                effect.対象 === "回避能力" &&
                categories.includes("ステータス倍率")
            )
            {
                if(effect.修飾タイプ === "乗算")
                {
                    statMultiplier *= effectValue;
                }
                else if(
                    effect.修飾タイプ === "除算" &&
                    effectValue !== 0
                )
                {
                    statMultiplier /= effectValue;
                }
            }
        });
    });

    // ===================================
    // 基本値
    // ===================================

    const abilityBase =
        (agi + luk) / 2;

    const levelFactor =
        1 +
        levelBase *
        jobFactor *
        growthMultiplier;

    const base =
        levelFactor * abilityBase;

    // ===================================
    // 才能・無能補正
    // ===================================

    const talentFactor =
        (100 + talentBonus) / 100;

    const afterTalent =
        base * talentFactor;

    // ===================================
    // 装備・スキル・変換
    // ===================================

    const beforeMultiplier =
        afterTalent +
        equipmentValue +
        skillAddition +
        conversionAddition;

    // ===================================
    // ステータス倍率
    // ===================================

    const beforeFloor =
        beforeMultiplier *
        statMultiplier;

    // 小数点以下切り捨て
    const rawValue =
        Math.floor(beforeFloor);

    // 下限1
    const value =
        Math.max(1, rawValue);

    return {
        value,
        rawValue,

        // 計算途中
        abilityBase,
        levelBase,
        growthMultiplier,
        jobFactor,
        levelFactor,
        base,
        talentBonus,
        talentFactor,
        afterTalent,
        equipmentValue,
        skillAddition,
        conversionAddition,
        statMultiplier,
        beforeMultiplier,
        beforeFloor
    };
}
// =======================================
// 魔法回復量の独立計算
// =======================================

function calculateMagicHealingFromValues({
    level,
    raceName,
    spirit,
    jobMultiplier,
    equipmentMagicHealing,
    attackCount,
    activeSkillIds
})
{
    const numbers = [
        level,
        spirit,
        jobMultiplier,
        equipmentMagicHealing,
        attackCount
    ].map(Number);

    if(numbers.some(x => !Number.isFinite(x)))
    {
        return null;
    }

    const [
        lv,
        spr,
        jobFactor,
        equipmentValue,
        attackCountValue
    ] = numbers;

    const levelBase =
        calculateBattleStatLevelBase(
            lv,
            raceName
        );

    if(!Number.isFinite(levelBase))
    {
        return null;
    }

    const growthMultiplier =
        calculateBattleStatGrowthMultiplier(
            activeSkillIds
        );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let talentBonus = 0;
    let skillAddition = 0;
    let conversionAddition = 0;
    let statMultiplier = 1;

    // ===================================
    // スキル効果を集計
    // ===================================

    skillData.forEach(skill =>
    {
        if(!activeIds.has(Number(skill.id)))
        {
            return;
        }

        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        (skill.効果詳細 ?? []).forEach(effect =>
        {
            const effectValue =
                Number(effect.効果);

            if(!Number.isFinite(effectValue))
            {
                return;
            }

            // 才能・無能補正
            if(
                effect.対象 === "魔法回復量" &&
                categories.includes("才能スキル")
            )
            {
                talentBonus += effectValue;
            }

            // ステータス加算
            else if(
                effect.対象 === "魔法回復量" &&
                categories.includes("ステータス加算")
            )
            {
                skillAddition += effectValue;
            }

            // 攻撃回数から魔法回復量への変換
            else if(
                categories.includes("回復への変換") &&
                effect.対象 === "攻撃回数変換"
            )
            {
                conversionAddition +=
                    attackCountValue * effectValue;
            }

            // ステータス倍率
            else if(
                effect.対象 === "魔法回復量" &&
                categories.includes("ステータス倍率")
            )
            {
                if(effect.修飾タイプ === "乗算")
                {
                    statMultiplier *= effectValue;
                }
                else if(
                    effect.修飾タイプ === "除算" &&
                    effectValue !== 0
                )
                {
                    statMultiplier /= effectValue;
                }
            }
        });
    });

    // ===================================
    // 基本値
    // ===================================

    const levelFactor =
        1 +
        levelBase *
        jobFactor *
        2 *
        growthMultiplier;

    const base =
        levelFactor * spr;

    // ===================================
    // 才能・無能補正
    // ===================================

    const talentFactor =
        (100 + talentBonus) / 100;

    const afterTalent =
        base * talentFactor;

    // ===================================
    // 装備・スキル・変換
    // ===================================

    const beforeMultiplier =
        afterTalent +
        equipmentValue +
        skillAddition +
        conversionAddition;

    // ===================================
    // ステータス倍率
    // ===================================

    const beforeFloor =
        beforeMultiplier *
        statMultiplier;

    const rawValue =
        Math.floor(beforeFloor);

    const value =
        Math.max(1, rawValue);

    return {
        value,
        rawValue,
        levelBase,
        growthMultiplier,
        jobFactor,
        levelFactor,
        spirit: spr,
        base,
        talentBonus,
        talentFactor,
        afterTalent,
        equipmentValue,
        skillAddition,
        conversionAddition,
        statMultiplier,
        beforeMultiplier,
        beforeFloor
    };
}
// =======================================
// 魔法防御力の独立計算
// =======================================

function calculateMagicDefenseFromValues({
    level,
    raceName,
    spirit,
    jobMultiplier,
    equipmentMagicDefense,
    attackCount,
    magicHealing,
    activeSkillIds
})
{
    const numbers = [
        level,
        spirit,
        jobMultiplier,
        equipmentMagicDefense,
        attackCount,
        magicHealing
    ].map(Number);

    if(numbers.some(x => !Number.isFinite(x)))
    {
        return null;
    }

    const [
        lv,
        spr,
        jobFactor,
        equipmentValue,
        attackCountValue,
        magicHealingValue
    ] = numbers;

    const levelBase =
        calculateBattleStatLevelBase(
            lv,
            raceName
        );

    if(!Number.isFinite(levelBase))
    {
        return null;
    }

    const growthMultiplier =
        calculateBattleStatGrowthMultiplier(
            activeSkillIds
        );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let talentBonus = 0;
    let skillAddition = 0;
    let attackCountConversion = 0;
    let healingConversionRate = 0;
    let statMultiplier = 1;

    // ===================================
    // スキル効果を集計
    // ===================================

    skillData.forEach(skill =>
    {
        if(!activeIds.has(Number(skill.id)))
        {
            return;
        }

        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        (skill.効果詳細 ?? []).forEach(effect =>
        {
            const effectValue =
                Number(effect.効果);

            if(!Number.isFinite(effectValue))
            {
                return;
            }

            // 才能・無能補正
            if(
                effect.対象 === "魔法防御力" &&
                categories.includes("才能スキル")
            )
            {
                talentBonus += effectValue;
            }

            // ステータス加算
            else if(
                effect.対象 === "魔法防御力" &&
                categories.includes("ステータス加算")
            )
            {
                skillAddition += effectValue;
            }

            // 攻撃回数からの変換
            else if(
                categories.includes("魔防への変換") &&
                effect.対象 === "攻撃回数変換"
            )
            {
                attackCountConversion +=
                    attackCountValue * effectValue;
            }

            // 魔法回復量からの変換率
            else if(
                categories.includes("魔防への変換") &&
                effect.対象 === "回復変換"
            )
            {
                healingConversionRate +=
                    effectValue;
            }

            // ステータス倍率
            else if(
                effect.対象 === "魔法防御力" &&
                categories.includes("ステータス倍率")
            )
            {
                if(effect.修飾タイプ === "乗算")
                {
                    statMultiplier *= effectValue;
                }
                else if(
                    effect.修飾タイプ === "除算" &&
                    effectValue !== 0
                )
                {
                    statMultiplier /= effectValue;
                }
            }
        });
    });

    // ===================================
    // 基本値
    // ===================================

    const levelFactor =
        1 +
        levelBase *
        jobFactor *
        growthMultiplier;

    const base =
        levelFactor * spr;

    // ===================================
    // 才能・無能補正
    // ===================================

    const talentFactor =
        (100 + talentBonus) / 100;

    const afterTalent =
        base * talentFactor;

    // ===================================
    // 魔法回復量からの変換
    // ===================================

    const healingConversion =
        magicHealingValue *
        healingConversionRate / 100;

    // ===================================
    // 装備・スキル・変換を加算
    // ===================================

    const conversionAddition =
        attackCountConversion +
        healingConversion;

    const beforeMultiplier =
        afterTalent +
        equipmentValue +
        skillAddition +
        conversionAddition;

    // ===================================
    // ステータス倍率
    // ===================================

    const beforeFloor =
        beforeMultiplier *
        statMultiplier;

    const rawValue =
        Math.floor(beforeFloor);

    const value =
        Math.max(1, rawValue);

    return {
        value,
        rawValue,

        // 基本計算
        levelBase,
        growthMultiplier,
        jobFactor,
        levelFactor,
        spirit: spr,
        base,

        // 才能・無能
        talentBonus,
        talentFactor,
        afterTalent,

        // 装備・加算
        equipmentValue,
        skillAddition,

        // 変換
        attackCountConversion,
        healingConversionRate,
        healingConversion,
        conversionAddition,

        // 最終倍率
        statMultiplier,
        beforeMultiplier,
        beforeFloor
    };
}
// =======================================
// 魔法攻撃力の独立計算
// =======================================

function calculateMagicAttackFromValues({
    level,
    raceName,
    intelligence,
    jobMultiplier,
    equipmentMagicAttack,
    attackCount,
    magicHealing,
    activeSkillIds
})
{
    const numbers = [
        level,
        intelligence,
        jobMultiplier,
        equipmentMagicAttack,
        attackCount,
        magicHealing
    ].map(Number);

    if(numbers.some(x => !Number.isFinite(x)))
    {
        return null;
    }

    const [
        lv,
        int,
        jobFactor,
        equipmentValue,
        attackCountValue,
        magicHealingValue
    ] = numbers;

    const levelBase =
        calculateBattleStatLevelBase(
            lv,
            raceName
        );

    if(!Number.isFinite(levelBase))
    {
        return null;
    }

    const growthMultiplier =
        calculateBattleStatGrowthMultiplier(
            activeSkillIds
        );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let talentBonus = 0;
    let skillAddition = 0;
    let attackCountConversion = 0;
    let healingConversionRate = 0;
    let statMultiplier = 1;

    // ===================================
    // スキル効果を集計
    // ===================================

    skillData.forEach(skill =>
    {
        if(!activeIds.has(Number(skill.id)))
        {
            return;
        }

        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        (skill.効果詳細 ?? []).forEach(effect =>
        {
            const effectValue =
                Number(effect.効果);

            if(!Number.isFinite(effectValue))
            {
                return;
            }

            // 才能・無能補正
            if(
                effect.対象 === "魔法攻撃力" &&
                categories.includes("才能スキル")
            )
            {
                talentBonus += effectValue;
            }

            // ステータス加算
            else if(
                effect.対象 === "魔法攻撃力" &&
                categories.includes("ステータス加算")
            )
            {
                skillAddition += effectValue;
            }

            // 攻撃回数からの変換
            else if(
                categories.includes("魔攻への変換") &&
                effect.対象 === "攻撃回数変換"
            )
            {
                attackCountConversion +=
                    attackCountValue * effectValue;
            }

            // 魔法回復量からの変換率
            else if(
                categories.includes("魔攻への変換") &&
                effect.対象 === "回復変換"
            )
            {
                healingConversionRate +=
                    effectValue;
            }

            // ステータス倍率
            else if(
                effect.対象 === "魔法攻撃力" &&
                categories.includes("ステータス倍率")
            )
            {
                if(effect.修飾タイプ === "乗算")
                {
                    statMultiplier *= effectValue;
                }
                else if(
                    effect.修飾タイプ === "除算" &&
                    effectValue !== 0
                )
                {
                    statMultiplier /= effectValue;
                }
            }
        });
    });

    // ===================================
    // 基本値
    // ===================================

    const levelFactor =
        1 +
        levelBase *
        jobFactor *
        growthMultiplier;

    const base =
        levelFactor * int;

    // ===================================
    // 才能・無能補正
    // ===================================

    const talentFactor =
        (100 + talentBonus) / 100;

    const afterTalent =
        base * talentFactor;

    // ===================================
    // 魔法回復量からの変換
    // ===================================

    const healingConversion =
        magicHealingValue *
        healingConversionRate / 100;

    // ===================================
    // 装備・スキル・変換を加算
    // ===================================

    const conversionAddition =
        attackCountConversion +
        healingConversion;

    const beforeMultiplier =
        afterTalent +
        equipmentValue +
        skillAddition +
        conversionAddition;

    // ===================================
    // ステータス倍率
    // ===================================

    const beforeFloor =
        beforeMultiplier *
        statMultiplier;

    const rawValue =
        Math.floor(beforeFloor);

    const value =
        Math.max(1, rawValue);

    return {
        value,
        rawValue,

        // 基本計算
        levelBase,
        growthMultiplier,
        jobFactor,
        levelFactor,
        intelligence: int,
        base,

        // 才能・無能
        talentBonus,
        talentFactor,
        afterTalent,

        // 装備・加算
        equipmentValue,
        skillAddition,

        // 変換
        attackCountConversion,
        healingConversionRate,
        healingConversion,
        conversionAddition,

        // 最終倍率
        statMultiplier,
        beforeMultiplier,
        beforeFloor
    };
}
// =======================================
// 攻撃力の独立計算
// =======================================

function calculateAttackPowerFromValues({
    level,
    raceName,
    strength,
    jobMultiplier,
    equipmentAttack,
    magicAttack,
    magicHealing,
    defense,
    isUnarmed,
    oppositeGenderCount,
    activeSkillIds
})
{
    const numbers = [
        level,
        strength,
        jobMultiplier,
        equipmentAttack,
        magicAttack,
        magicHealing,
        defense,
        oppositeGenderCount
    ].map(Number);

    if(numbers.some(x => !Number.isFinite(x)))
    {
        return null;
    }

    const [
        lv,
        str,
        jobFactor,
        equipmentValue,
        magicAttackValue,
        magicHealingValue,
        defenseValue,
        oppositeCount
    ] = numbers;

    const levelBase =
        calculateBattleStatLevelBase(
            lv,
            raceName
        );

    if(!Number.isFinite(levelBase))
    {
        return null;
    }

    const growthMultiplier =
        calculateBattleStatGrowthMultiplier(
            activeSkillIds
        );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let overwriteValue = null;
    let talentBonus = 0;
    let skillAddition = 0;

    let unarmedAddition = 0;
    let unarmedMultiplier = 1;

    let magicAttackConversionRate = 0;
    let healingConversionRate = 0;
    let defenseConversionRate = 0;

    let statMultiplier = 1;

    // ===================================
    // スキル効果を集計
    // ===================================

    skillData.forEach(skill =>
    {
        if(!activeIds.has(Number(skill.id)))
        {
            return;
        }

        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        (skill.効果詳細 ?? []).forEach(effect =>
        {
            const effectValue =
                Number(effect.効果);

            if(!Number.isFinite(effectValue))
            {
                return;
            }

            // 攻撃力の上書き
            if(
                effect.対象 === "攻撃力" &&
                effect.修飾タイプ === "上書き"
            )
            {
                overwriteValue = effectValue;
                return;
            }

            // 才能・無能補正
            if(
                effect.対象 === "攻撃力" &&
                categories.includes("才能スキル")
            )
            {
                talentBonus += effectValue;
            }

            // ステータス加算
            else if(
                effect.対象 === "攻撃力" &&
                categories.includes("ステータス加算")
            )
            {
                skillAddition += effectValue;
            }

// 格闘スキル
else if(
    categories.includes("格闘スキル") &&
    effect.対象 === "格闘倍率"
)
{
    if(effect.修飾タイプ === "加算")
    {
        unarmedAddition += effectValue;
    }
    else if(effect.修飾タイプ === "乗算")
    {
        unarmedMultiplier *= effectValue;
    }
}
    
            // 魔法攻撃力からの変換
            else if(
                categories.includes("攻撃への変換") &&
                effect.対象 === "魔攻変換"
            )
            {
                magicAttackConversionRate +=
                    effectValue;
            }

            // 魔法回復量からの変換
            else if(
                categories.includes("攻撃への変換") &&
                effect.対象 === "回復変換"
            )
            {
                healingConversionRate +=
                    effectValue;
            }

            // 防御力からの変換
            else if(
                categories.includes("攻撃への変換") &&
                effect.対象 === "防御変換"
            )
            {
                defenseConversionRate +=
                    effectValue;
            }

            // ステータス倍率
            else if(
                effect.対象 === "攻撃力" &&
                categories.includes("ステータス倍率")
            )
            {
                // 異性人数による特殊倍率
                if(
                    Number(skill.id) === 31602 &&
                    effect.効果タイプ === "異性人数乗算"
                )
                {
                    statMultiplier *=
                        Math.pow(1.05, oppositeCount);
                }
                else if(
                    effect.修飾タイプ === "乗算"
                )
                {
                    statMultiplier *= effectValue;
                }
                else if(
                    effect.修飾タイプ === "除算" &&
                    effectValue !== 0
                )
                {
                    statMultiplier /= effectValue;
                }
            }
        });
    });

    // ===================================
    // 上書きスキル
    // ===================================

    if(overwriteValue !== null)
    {
        const rawValue =
            Math.floor(overwriteValue);

        return {
            value: Math.max(1, rawValue),
            rawValue,
            overwritten: true,
            overwriteValue
        };
    }

    // ===================================
    // 基本値
    // ===================================

    const levelFactor =
        1 +
        levelBase *
        jobFactor *
        growthMultiplier;

    const base =
        levelFactor * str;

    // ===================================
    // 才能・無能補正
    // ===================================

    const talentFactor =
        (100 + talentBonus) / 100;

    const afterTalent =
        base * talentFactor;

    // ===================================
    // ステータス加算
    // ※装備分はまだ加算しない
    // ===================================

    const beforeUnarmed =
        afterTalent +
        skillAddition;

    // ===================================
    // 格闘補正
    // ===================================

    const unarmedFactor =
        isUnarmed
            ? (
                (100 + unarmedAddition) / 100
              ) * unarmedMultiplier
            : 1;

    const afterUnarmed =
        beforeUnarmed *
        unarmedFactor;

    // ===================================
    // 他能力値からの変換
    // ===================================

    const magicAttackConversion =
        magicAttackValue *
        magicAttackConversionRate / 100;

    const healingConversion =
        magicHealingValue *
        healingConversionRate / 100;

    const defenseConversion =
        defenseValue *
        defenseConversionRate / 100;

    const conversionAddition =
        magicAttackConversion +
        healingConversion +
        defenseConversion;

    // ===================================
    // 装備・変換を加算
    // ===================================

    const beforeMultiplier =
        afterUnarmed +
        equipmentValue +
        conversionAddition;

    // ===================================
    // 最終倍率
    // ===================================

    const beforeFloor =
        beforeMultiplier *
        statMultiplier;

    const rawValue =
        Math.floor(beforeFloor);

    const value =
        Math.max(1, rawValue);

    return {
        value,
        rawValue,
        overwritten: false,

        levelBase,
        growthMultiplier,
        jobFactor,
        levelFactor,

        strength: str,
        base,

        talentBonus,
        talentFactor,
        afterTalent,

        skillAddition,
        beforeUnarmed,

        isUnarmed,
        unarmedAddition,
        unarmedMultiplier,
        unarmedFactor,
        afterUnarmed,

        equipmentValue,

        magicAttackConversionRate,
        healingConversionRate,
        defenseConversionRate,

        magicAttackConversion,
        healingConversion,
        defenseConversion,
        conversionAddition,

        statMultiplier,
        beforeMultiplier,
        beforeFloor
    };
}
// =======================================
// 命中精度の独立計算
// =======================================

function calculateAccuracyFromValues({
    level,
    raceName,
    strength,
    agility,
    jobMultiplier,
    equipmentAccuracy,
    equipmentAttack,
    magicAttack,
    magicHealing,
    defense,
    attackPower,
    activeSkillIds
})
{
    const numbers = [
        level,
        strength,
        agility,
        jobMultiplier,
        equipmentAccuracy,
        equipmentAttack,
        magicAttack,
        magicHealing,
        defense,
        attackPower
    ].map(Number);

    if(numbers.some(x => !Number.isFinite(x)))
    {
        return null;
    }

    const [
        lv,
        str,
        agi,
        jobFactor,
        equipmentValue,
        equipmentAttackValue,
        magicAttackValue,
        magicHealingValue,
        defenseValue,
        attackPowerValue
    ] = numbers;

    const levelBase =
        calculateBattleStatLevelBase(
            lv,
            raceName
        );

    if(!Number.isFinite(levelBase))
    {
        return null;
    }

    const growthMultiplier =
        calculateBattleStatGrowthMultiplier(
            activeSkillIds
        );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let talentBonus = 0;
    let skillAddition = 0;

    let magicAttackConversionRate = 0;
    let healingConversionRate = 0;
    let defenseConversionRate = 0;

    let statMultiplier = 1;
    let conditionalMultiplier = 1;

    // ===================================
    // スキル効果を集計
    // ===================================

    skillData.forEach(skill =>
    {
        if(!activeIds.has(Number(skill.id)))
        {
            return;
        }

        const skillId =
            Number(skill.id);

        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        (skill.効果詳細 ?? []).forEach(effect =>
        {
            const effectValue =
                Number(effect.効果);

            if(!Number.isFinite(effectValue))
            {
                return;
            }

            // 才能・無能補正
            if(
                effect.対象 === "命中精度" &&
                categories.includes("才能スキル")
            )
            {
                talentBonus += effectValue;
            }

            // ステータス加算
            else if(
                effect.対象 === "命中精度" &&
                categories.includes("ステータス加算")
            )
            {
                skillAddition += effectValue;
            }

            // 魔法攻撃力からの変換
            else if(
                categories.includes("命中への変換") &&
                effect.対象 === "魔攻変換"
            )
            {
                magicAttackConversionRate +=
                    effectValue;
            }

            // 魔法回復量からの変換
            else if(
                categories.includes("命中への変換") &&
                effect.対象 === "回復変換"
            )
            {
                healingConversionRate +=
                    effectValue;
            }

            // 防御力からの変換
            else if(
                categories.includes("命中への変換") &&
                effect.対象 === "防御変換"
            )
            {
                defenseConversionRate +=
                    effectValue;
            }

            // ステータス倍率
            else if(
                effect.対象 === "命中精度" &&
                categories.includes("ステータス倍率")
            )
            {
                // 条件付きスキルは後で処理
                if(
                    skillId === 61082 ||
                    skillId === 61083
                )
                {
                    return;
                }

                if(effect.修飾タイプ === "乗算")
                {
                    statMultiplier *= effectValue;
                }
                else if(
                    effect.修飾タイプ === "除算" &&
                    effectValue !== 0
                )
                {
                    statMultiplier /= effectValue;
                }
            }
        });
    });

    // ===================================
    // 基本値
    // ===================================

    const levelFactor =
        1 +
        levelBase *
        jobFactor *
        2 *
        growthMultiplier;

    const base =
        levelFactor *
        (str + agi) / 2 +
        50;

    // ===================================
    // 才能・無能補正
    // ===================================

    const talentFactor =
        (100 + talentBonus) / 100;

    const afterTalent =
        base * talentFactor;

    // ===================================
    // 変換分
    // ===================================

    const magicAttackConversion =
        magicAttackValue *
        magicAttackConversionRate / 100;

    const healingConversion =
        magicHealingValue *
        healingConversionRate / 100;

    const defenseConversion =
        defenseValue *
        defenseConversionRate / 100;

    const conversionAddition =
        magicAttackConversion +
        healingConversion +
        defenseConversion;

    // ===================================
    // 装備・スキル・変換を加算
    // ===================================

    const beforeMultiplier =
        afterTalent +
        equipmentValue +
        skillAddition +
        conversionAddition;

    // ===================================
    // 通常のステータス倍率
    // ===================================

    const beforeCondition =
        beforeMultiplier *
        statMultiplier;

    // ===================================
    // 命中精度と攻撃力の比較
    // ===================================

    const accuracyConditionMet =
        beforeCondition >=
        attackPowerValue * 2;
// ===================================
// 命中条件付きスキルの最終判定
// ===================================

const accuracySkillStatus =
    calculateActiveSkillsFromIds(
        [...activeIds].filter(
            id =>
                id === 61082 ||
                id === 61083
        ),
        lv,
        {
            accuracyBeforeCondition:
                beforeCondition,

            attackPower:
                attackPowerValue
        }
    );
    const conditionalSkillIds = [];

    if(accuracyConditionMet)
    {
        for(const skill of skillData)
        {
            const id = Number(skill.id);

            if(
                id !== 61082 &&
                id !== 61083
            )
            {
                continue;
            }

if(
    !accuracySkillStatus.active.includes(id)
)
{
    continue;
}

            let applied = false;

            for(const effect of skill.効果詳細 ?? [])
            {
                if(
                    effect.対象 !== "命中精度" ||
                    effect.修飾タイプ !== "乗算"
                )
                {
                    continue;
                }

                const value =
                    Number(effect.効果);

                if(!Number.isFinite(value))
                {
                    continue;
                }

                conditionalMultiplier *= value;
                applied = true;
            }

            if(applied)
            {
                conditionalSkillIds.push(id);
            }
        }
    }

    const afterCondition =
        beforeCondition *
        conditionalMultiplier;

    // ===================================
    // 装備攻撃力0による1.6倍補正
    // ===================================

    const zeroAttackMultiplier =
        equipmentAttackValue === 0
            ? 1.6
            : 1;

    const beforeFloor =
        afterCondition *
        zeroAttackMultiplier;

    // ===================================
    // 最終値
    // ===================================

    const rawValue =
        Math.floor(beforeFloor);

    const value =
        Math.max(1, rawValue);

    return {
        value,
        rawValue,

        levelBase,
        growthMultiplier,
        jobFactor,
        levelFactor,

        strength: str,
        agility: agi,
        base,

        talentBonus,
        talentFactor,
        afterTalent,

        equipmentValue,
        equipmentAttackValue,
        skillAddition,

        magicAttackConversionRate,
        healingConversionRate,
        defenseConversionRate,

        magicAttackConversion,
        healingConversion,
        defenseConversion,
        conversionAddition,

        beforeMultiplier,
        statMultiplier,

        beforeCondition,
        attackPowerValue,
        accuracyConditionMet,
        accuracySkillStatus,

        conditionalMultiplier,
        conditionalSkillIds,
        afterCondition,

        zeroAttackMultiplier,
        beforeFloor
    };
}

// =======================================
// 最大HPの独立計算
// =======================================

function calculateMaxHPFromValues({
    level,
    raceName,
    vitality,
    jobMultiplier,
    equipmentMaxHP,

    magicAttack,
    magicHealing,
    defense,
    evasion,
    attackPower,

    sameGenderCount,
    hasLeonAura,
    activeSkillIds
})
{
    const numbers = [
        level,
        vitality,
        jobMultiplier,
        equipmentMaxHP,
        magicAttack,
        magicHealing,
        defense,
        evasion,
        attackPower,
        sameGenderCount
    ].map(Number);

    if(numbers.some(x => !Number.isFinite(x)))
    {
        return null;
    }

    const [
        lv,
        vit,
        jobFactor,
        equipmentValue,
        magicAttackValue,
        magicHealingValue,
        defenseValue,
        evasionValue,
        attackPowerValue,
        sameCount
    ] = numbers;

    if(
        !Number.isInteger(sameCount) ||
        sameCount < 0
    )
    {
        return null;
    }

    const levelBase =
        calculateBattleStatLevelBase(
            lv,
            raceName
        );

    if(!Number.isFinite(levelBase))
    {
        return null;
    }

    const growthMultiplier =
        calculateBattleStatGrowthMultiplier(
            activeSkillIds
        );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let talentBonus = 0;

    // 変換率
    let magicAttackConversionRate = 0;
    let healingConversionRate = 0;
    let defenseConversionRate = 0;
    let evasionConversionRate = 0;
    let attackConversionRate = 0;

    // 除算加算
    let attackDivisionConversion = 0;

    // 最大HP割合上昇
    let hpPercentageBonus = 0;

    // 通常倍率
    let statMultiplier = 1;

    // 特殊倍率
    let sameGenderMultiplier = 1;
    let leonMultiplier = 1;

    // ===================================
    // スキル効果を集計
    // ===================================

    skillData.forEach(skill =>
    {
        const skillId =
            Number(skill.id);

        // ロードレオンの支援効果は
        // 所持スキルとは別に判定する
        const isLeonAura =
            skillId === 60301 &&
            hasLeonAura === true;

        if(
            !activeIds.has(skillId) &&
            !isLeonAura
        )
        {
            return;
        }

        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        (skill.効果詳細 ?? []).forEach(effect =>
        {
            const effectValue =
                Number(effect.効果);

            if(!Number.isFinite(effectValue))
            {
                return;
            }

            // ===================================
            // 才能補正
            // ===================================

            if(
                effect.対象 === "最大HP" &&
                categories.includes("才能スキル")
            )
            {
                talentBonus += effectValue;
            }

            // ===================================
            // HPへの変換
            // ===================================

            else if(
                categories.includes("HPへの変換")
            )
            {
                switch(effect.対象)
                {
                    case "魔攻変換":
                        magicAttackConversionRate +=
                            effectValue;
                        break;

                    case "回復変換":
                        healingConversionRate +=
                            effectValue;
                        break;

                    case "防御変換":
                        defenseConversionRate +=
                            effectValue;
                        break;

                    case "回避変換":
                        evasionConversionRate +=
                            effectValue;
                        break;

                    case "攻撃変換":

                        if(
                            effect.修飾タイプ ===
                            "除算加算"
                        )
                        {
                            if(effectValue !== 0)
                            {
                                attackDivisionConversion +=
                                    attackPowerValue /
                                    effectValue;
                            }
                        }
                        else
                        {
                            attackConversionRate +=
                                effectValue;
                        }

                        break;
                }
            }

            // ===================================
            // 最大HP割合上昇
            // ===================================

else if(
    categories.includes("最大HP割合上昇")
)
{
    hpPercentageBonus += effectValue;
}

            // ===================================
            // ステータス倍率
            // ===================================

            else if(
                effect.対象 === "最大HP" &&
                categories.includes(
                    "ステータス倍率"
                )
            )
            {
                // 同性人数による倍率
                if(skillId === 31601)
                {
                    sameGenderMultiplier *=
                        Math.pow(
                            effectValue,
                            sameCount
                        );
                }

                // ロードレオンの支援効果
                else if(skillId === 60301)
                {
                    if(isLeonAura)
                    {
                        leonMultiplier *=
                            effectValue;
                    }
                }

                // 通常の乗算
                else if(
                    effect.修飾タイプ === "乗算"
                )
                {
                    statMultiplier *=
                        effectValue;
                }

                // 通常の除算
                else if(
                    effect.修飾タイプ === "除算" &&
                    effectValue !== 0
                )
                {
                    statMultiplier /=
                        effectValue;
                }
            }
        });
    });

    // ===================================
    // 基本値
    // ===================================

    const levelFactor =
        1 +
        levelBase *
        jobFactor *
        10 *
        growthMultiplier;

    const base =
        levelFactor * vit + 1;

    // ===================================
    // 才能補正
    // ===================================

    const talentFactor =
        (100 + talentBonus) / 100;

    const afterTalent =
        base * talentFactor;

    // ===================================
    // 変換値
    // ===================================

    const magicAttackConversion =
        magicAttackValue *
        magicAttackConversionRate / 100;

    const healingConversion =
        magicHealingValue *
        healingConversionRate / 100;

    const defenseConversion =
        defenseValue *
        defenseConversionRate / 100;

    const evasionConversion =
        evasionValue *
        evasionConversionRate / 100;

    const attackConversion =
        attackPowerValue *
        attackConversionRate / 100;

    const conversionAddition =
        magicAttackConversion +
        healingConversion +
        defenseConversion +
        evasionConversion +
        attackConversion +
        attackDivisionConversion;

    // ===================================
    // 装備・変換を加算
    // ===================================

    const beforeMultiplier =
        afterTalent +
        equipmentValue +
        conversionAddition;

    // ===================================
    // 最大HP割合上昇
    // ===================================

    const hpPercentageFactor =
        (100 + hpPercentageBonus) / 100;

    const afterPercentage =
        beforeMultiplier *
        hpPercentageFactor;

    // ===================================
    // 最終倍率
    // ===================================

    const beforeFloor =
        afterPercentage *
        statMultiplier *
        sameGenderMultiplier *
        leonMultiplier + 10;

    const rawValue =
        Math.floor(beforeFloor);

    const value =
        Math.max(1, rawValue);

    return {
        value,
        rawValue,

        levelBase,
        growthMultiplier,
        jobFactor,
        levelFactor,

        vitality: vit,
        base,

        talentBonus,
        talentFactor,
        afterTalent,

        equipmentValue,

        magicAttackConversionRate,
        healingConversionRate,
        defenseConversionRate,
        evasionConversionRate,
        attackConversionRate,

        magicAttackConversion,
        healingConversion,
        defenseConversion,
        evasionConversion,
        attackConversion,
        attackDivisionConversion,
        conversionAddition,

        beforeMultiplier,

        hpPercentageBonus,
        hpPercentageFactor,
        afterPercentage,

        statMultiplier,
        sameGenderMultiplier,
        leonMultiplier,

        hasLeonAura,
        beforeFloor
    };
}

// =======================================
// 攻撃回数の独立計算
// =======================================

function calculateAttackCountFromValues({
    level,
    agility,
    jobMultiplier,
    equipmentAttackCount,
    activeSkillIds
})
{
    // ===================================
    // ① 基本値
    // ===================================

    const agilityBase =
        calculateAttackCountAgilityBase(
            agility
        );

    const levelBase =
        calculateAttackCountLevelBase(
            level
        );

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let levelSkillMultiplier = 1;
    let talentMultiplier = 1;

    let baseMultiplier = 1;
    let addition = 0;
    let attackMultiplier = 1;
    let conversionCount = 0;
    let reduction = 0;

    // ===================================
    // スキル効果を集計
    // ===================================

    skillData.forEach(
        skill =>
        {
            if(
                !activeIds.has(
                    Number(skill.id)
                )
            )
            {
                return;
            }

            (skill.効果詳細 ?? []).forEach(
                effect =>
                {
                    const target =
                        effect.対象;

                    const modifier =
                        effect.修飾タイプ;

                    const value =
                        Number(effect.効果);

                    if(!Number.isFinite(value))
                    {
                        return;
                    }

                    // Lv依存式の倍率
                    if(
                        target ===
                        "ステータスLv依存式[回数含む]"
                    )
                    {
                        levelSkillMultiplier *= value;
                    }

                    // 回数才能
                    else if(target === "回数才能")
                    {
                        if(modifier === "乗算")
                        {
                            talentMultiplier *= value;
                        }
                        else if(
                            modifier === "除算" &&
                            value !== 0
                        )
                        {
                            talentMultiplier /= value;
                        }
                    }

                    // 回数基本値
                    else if(target === "回数基本値")
                    {
                        baseMultiplier *= value;
                    }

                    // 回数加算
                    else if(target === "回数加算")
                    {
                        addition += value;
                    }

                    // 攻撃回数倍率
                    else if(target === "攻撃回数")
                    {
                        attackMultiplier *= value;
                    }

                    // 攻撃回数変換
                    else if(target === "攻撃回数変換")
                    {
                        conversionCount++;
                    }

                    // 回数減算
                    else if(target === "回数減算")
                    {
                        reduction += value;
                    }
                }
            );
        }
    );

    const base =
        agilityBase *
        levelBase *
        Number(jobMultiplier) *
        0.0125 *
        levelSkillMultiplier *
        talentMultiplier;

    // ===================================
    // ② 個別に四捨五入して合算
    // ===================================

    const roundedPositive =
        Math.round(base + 0.1);

    const roundedNegative =
        Math.round(base - 0.3);

    const roundedBase =
        roundedPositive + roundedNegative;

    // ===================================
    // ③ 回数基本値倍率
    // ===================================

    const afterBaseMultiplier =
        roundedBase * baseMultiplier;

    // ===================================
    // ④ 回数加算・装備値
    // ===================================

    const afterAddition =
        afterBaseMultiplier +
        addition +
        (Number(equipmentAttackCount) || 0);

    // ===================================
    // ⑤ 攻撃回数倍率
    // ===================================

    const afterAttackMultiplier =
        Math.round(
            afterAddition * attackMultiplier
        );

    // ===================================
    // ⑥ 攻撃回数変換
    // ===================================

    const conversionMultiplier =
        Math.pow(
            0.5,
            conversionCount
        );

    const afterConversion =
        Math.round(
            afterAttackMultiplier *
            conversionMultiplier
        );

    // ===================================
    // ⑦ 回数減算
    // ===================================

// 下限適用前の攻撃回数
const rawValue =
    afterConversion + reduction;

// 攻撃回数の下限は1回
const value =
    Math.max(
        1,
        rawValue
    );
    
    return {
        value,
        rawValue,

        // 計算途中の確認用
        base,
        roundedPositive,
        roundedNegative,
        roundedBase,
        afterBaseMultiplier,
        afterAddition,
        afterAttackMultiplier,
        conversionMultiplier,
        afterConversion,

        // 各種補正
        agilityBase,
        levelBase,
        jobMultiplier,
        levelSkillMultiplier,
        talentMultiplier,
        baseMultiplier,
        addition,
        attackMultiplier,
        conversionCount,
        reduction,
        equipmentAttackCount
    };
}
// =======================================
// 職業別の戦闘能力値係数
// =======================================

function getJobBattleStatMultiplier(
    jobValue,
    statName
)
{
    const job =
        jobData.find(
            item =>
                String(item.id) ===
                    String(jobValue) ||
                item.職業名 === jobValue
        );

    if(!job)
    {
        return null;
    }

    const value =
        Number(job[statName]);

    return Number.isFinite(value)
        ? value
        : null;
}
// =======================================
// 現在の攻撃回数を計算
// =======================================

function calculateCurrentAttackCount()
{
const currentJob =
    getSelectedJob(
        "currentJobSelect"
    );

const jobMultiplier =
    getJobBattleStatMultiplier(
        currentJob?.id,
        "攻撃回数"
    );
    
    if(jobMultiplier === null)
    {
        return null;
    }

    updateCalculatedBaseStats();

    return calculateAttackCountFromValues({
        level:
            state.level,

        agility:
            state.calculatedBaseStats["敏捷"],

        jobMultiplier,

        equipmentAttackCount:
            state.equipmentBattleStats?.[
                "攻撃回数"
            ] ?? 0,

        activeSkillIds:
            state.activeSkillIds
    });
}
// =======================================
// 現在キャラクターの必殺率を計算
// =======================================

function calculateCurrentCriticalRate()
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const character =
        getCurrentEquipmentCharacter();

    if(!currentJob || !character)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            currentJob.id,
            "必殺率"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    // 攻撃回数は下限適用後の値
    const attackCountResult =
        calculateCurrentAttackCount();

    if(!attackCountResult)
    {
        return null;
    }

    updateCalculatedBaseStats();

    return calculateCriticalRateFromValues({
        level:
            state.level,

        raceName:
            character.raceName,

        agility:
            state.calculatedBaseStats["敏捷"],

        luck:
            state.calculatedBaseStats["運"],

        jobMultiplier,

        equipmentCriticalRate:
            state.equipmentBattleStats?.["必殺率"] ?? 0,

        attackCount:
            attackCountResult.value,

        activeSkillIds:
            state.activeSkillIds
    });
}
// =======================================
// 現在キャラクターの罠解除能力
// =======================================

function calculateCurrentTrapDisarm()
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const character =
        getCurrentEquipmentCharacter();

    if(!currentJob || !character)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            currentJob.id,
            "罠解除能力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    updateCalculatedBaseStats();

    return calculateTrapDisarmFromValues({
        level:
            state.level,

        raceName:
            character.raceName,

        agility:
            state.calculatedBaseStats["敏捷"],

        luck:
            state.calculatedBaseStats["運"],

        jobMultiplier,

        equipmentTrapDisarm:
            state.equipmentBattleStats?.[
                "罠解除能力"
            ] ?? 0,

        activeSkillIds:
            state.activeSkillIds
    });
}
// =======================================
// 現在キャラクターの防御力
// =======================================

function calculateCurrentDefense()
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const character =
        getCurrentEquipmentCharacter();

    if(!currentJob || !character)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            currentJob.id,
            "防御力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const attackCountResult =
        calculateCurrentAttackCount();

    if(!attackCountResult)
    {
        return null;
    }

    updateCalculatedBaseStats();

    return calculateDefenseFromValues({
        level:
            state.level,

        raceName:
            character.raceName,

        vitality:
            state.calculatedBaseStats["体力"],

        jobMultiplier,

        equipmentDefense:
            state.equipmentBattleStats?.[
                "防御力"
            ] ?? 0,

        // 下限適用後の攻撃回数
        attackCount:
            attackCountResult.value,

        activeSkillIds:
            state.activeSkillIds
    });
}
// =======================================
// 現在キャラクターの回避能力
// =======================================

function calculateCurrentEvasion()
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const character =
        getCurrentEquipmentCharacter();

    if(!currentJob || !character)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            currentJob.id,
            "回避能力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const attackCountResult =
        calculateCurrentAttackCount();

    if(!attackCountResult)
    {
        return null;
    }

    updateCalculatedBaseStats();

    return calculateEvasionFromValues({
        level: state.level,
        raceName: character.raceName,

        agility:
            state.calculatedBaseStats["敏捷"],

        luck:
            state.calculatedBaseStats["運"],

        jobMultiplier,

        equipmentEvasion:
            state.equipmentBattleStats?.[
                "回避能力"
            ] ?? 0,

        attackCount:
            attackCountResult.value,

        activeSkillIds:
            state.activeSkillIds
    });
}
function calculateCurrentMagicHealing()
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const character =
        getCurrentEquipmentCharacter();

    if(!currentJob || !character)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            currentJob.id,
            "魔法回復量"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const attackCountResult =
        calculateCurrentAttackCount();

    if(!attackCountResult)
    {
        return null;
    }

    updateCalculatedBaseStats();

    return calculateMagicHealingFromValues({
        level: state.level,
        raceName: character.raceName,

        spirit:
            state.calculatedBaseStats["精神"],

        jobMultiplier,

        equipmentMagicHealing:
            state.equipmentBattleStats?.[
                "魔法回復量"
            ] ?? 0,

        attackCount:
            attackCountResult.value,

        activeSkillIds:
            state.activeSkillIds
    });
}
// =======================================
// 現在キャラクターの魔法防御力
// =======================================

function calculateCurrentMagicDefense()
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const character =
        getCurrentEquipmentCharacter();

    if(!currentJob || !character)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            currentJob.id,
            "魔法防御力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const attackCountResult =
        calculateCurrentAttackCount();

    const magicHealingResult =
        calculateCurrentMagicHealing();

    if(
        !attackCountResult ||
        !magicHealingResult
    )
    {
        return null;
    }

    updateCalculatedBaseStats();

    return calculateMagicDefenseFromValues({
        level:
            state.level,

        raceName:
            character.raceName,

        spirit:
            state.calculatedBaseStats["精神"],

        jobMultiplier,

        equipmentMagicDefense:
            state.equipmentBattleStats?.[
                "魔法防御力"
            ] ?? 0,

        attackCount:
            attackCountResult.value,

        magicHealing:
            magicHealingResult.value,

        activeSkillIds:
            state.activeSkillIds
    });
}
// =======================================
// 現在キャラクターの魔法攻撃力
// =======================================

function calculateCurrentMagicAttack()
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const character =
        getCurrentEquipmentCharacter();

    if(!currentJob || !character)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            currentJob.id,
            "魔法攻撃力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const attackCountResult =
        calculateCurrentAttackCount();

    const magicHealingResult =
        calculateCurrentMagicHealing();

    if(!attackCountResult || !magicHealingResult)
    {
        return null;
    }

    updateCalculatedBaseStats();

    return calculateMagicAttackFromValues({
        level: state.level,
        raceName: character.raceName,

        intelligence:
            state.calculatedBaseStats["知恵"],

        jobMultiplier,

        equipmentMagicAttack:
            state.equipmentBattleStats?.[
                "魔法攻撃力"
            ] ?? 0,

        attackCount:
            attackCountResult.value,

        magicHealing:
            magicHealingResult.value,

        activeSkillIds:
            state.activeSkillIds
    });
}
// =======================================
// 現在キャラクターの攻撃力
// =======================================

function calculateCurrentAttackPower()
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const character =
        getCurrentEquipmentCharacter();

    if(!currentJob || !character)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            currentJob.id,
            "攻撃力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    // 戦闘用の有効スキル
    const battleSkills =
        getCurrentBattleActiveSkills();

    if(!battleSkills)
    {
        return null;
    }

    // 変換元の戦闘能力値
    const magicAttackResult =
        calculateCurrentMagicAttack();

    const magicHealingResult =
        calculateCurrentMagicHealing();

    const defenseResult =
        calculateCurrentDefense();

    if(
        !magicAttackResult ||
        !magicHealingResult ||
        !defenseResult
    )
    {
        return null;
    }

    updateCalculatedBaseStats();

    return calculateAttackPowerFromValues({
        level:
            state.level,

        raceName:
            character.raceName,

        strength:
            state.calculatedBaseStats["力"],

        jobMultiplier,

        equipmentAttack:
            state.equipmentBattleStats?.[
                "攻撃力"
            ] ?? 0,

        magicAttack:
            magicAttackResult.value,

        magicHealing:
            magicHealingResult.value,

        defense:
            defenseResult.value,

        isUnarmed:
            state.isUnarmed,

        oppositeGenderCount:
            state.partySettings
                ?.oppositeGenderCount ?? 0,

        activeSkillIds:
            battleSkills.active
    });
}
// =======================================
// 現在キャラクターの命中精度
// =======================================

function calculateCurrentAccuracy()
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const character =
        getCurrentEquipmentCharacter();

    if(!currentJob || !character)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            currentJob.id,
            "命中精度"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    // 戦闘用の有効スキル
    const battleSkills =
        getCurrentBattleActiveSkills();

    if(!battleSkills)
    {
        return null;
    }

    // 変換元・比較元の能力値
    const attackPowerResult =
        calculateCurrentAttackPower();

    const magicAttackResult =
        calculateCurrentMagicAttack();

    const magicHealingResult =
        calculateCurrentMagicHealing();

    const defenseResult =
        calculateCurrentDefense();

    if(
        !attackPowerResult ||
        !magicAttackResult ||
        !magicHealingResult ||
        !defenseResult
    )
    {
        return null;
    }

    updateCalculatedBaseStats();

    return calculateAccuracyFromValues({
        level:
            state.level,

        raceName:
            character.raceName,

        strength:
            state.calculatedBaseStats["力"],

        agility:
            state.calculatedBaseStats["敏捷"],

        jobMultiplier,

        equipmentAccuracy:
            state.equipmentBattleStats?.[
                "命中精度"
            ] ?? 0,

        equipmentAttack:
            state.equipmentBattleStats?.[
                "攻撃力"
            ] ?? 0,

        magicAttack:
            magicAttackResult.value,

        magicHealing:
            magicHealingResult.value,

        defense:
            defenseResult.value,

        attackPower:
            attackPowerResult.value,

        activeSkillIds:
            battleSkills.active
    });
}
// =======================================
// 現在キャラクターの最大HP
// =======================================

function calculateCurrentMaxHP()
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const character =
        getCurrentEquipmentCharacter();

    if(!currentJob || !character)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            currentJob.id,
            "最大HP"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const battleSkills =
        getCurrentBattleActiveSkills();

    if(!battleSkills)
    {
        return null;
    }

    // ===================================
    // 変換元の戦闘能力値
    // ===================================

    const magicAttackResult =
        calculateCurrentMagicAttack();

    const magicHealingResult =
        calculateCurrentMagicHealing();

    const defenseResult =
        calculateCurrentDefense();

    const evasionResult =
        calculateCurrentEvasion();

    const attackPowerResult =
        calculateCurrentAttackPower();

    if(
        !magicAttackResult ||
        !magicHealingResult ||
        !defenseResult ||
        !evasionResult ||
        !attackPowerResult
    )
    {
        return null;
    }

    updateCalculatedBaseStats();

    return calculateMaxHPFromValues({
        level:
            state.level,

        raceName:
            character.raceName,

        vitality:
            state.calculatedBaseStats["体力"],

        jobMultiplier,

        equipmentMaxHP:
            state.equipmentBattleStats?.[
                "最大HP"
            ] ?? 0,

        magicAttack:
            magicAttackResult.value,

        magicHealing:
            magicHealingResult.value,

        defense:
            defenseResult.value,

        evasion:
            evasionResult.value,

        attackPower:
            attackPowerResult.value,

        sameGenderCount:
            state.partySettings
                ?.sameGenderCount ?? 0,

        hasLeonAura:
            state.partySettings
                ?.leon === true,

        activeSkillIds:
            battleSkills.active
    });
}
// =======================================
// 現在の攻撃回数を更新
// =======================================

function updateAttackCountCalculated()
{
    state.attackCountCalculated =
        calculateCurrentAttackCount();
}
// =======================================
// 保存データの攻撃回数を独立計算
// =======================================

function calculateSavedAttackCount()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            savedData.currentJob,
            "攻撃回数"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    return calculateAttackCountFromValues({
        level:
            context.level,

        agility:
            context.calculatedBaseStats["敏捷"],

        jobMultiplier,

        equipmentAttackCount:
            context.equipmentBattleStats["攻撃回数"] ?? 0,

        activeSkillIds:
            context.activeSkillIds
    });
}
// =======================================
// 保存キャラクターの必殺率を独立計算
// =======================================

function calculateSavedCriticalRate()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            savedData.currentJob,
            "必殺率"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    // 保存キャラクターの攻撃回数を使用
    const attackCountResult =
        calculateSavedAttackCount();

    if(!attackCountResult)
    {
        return null;
    }

    return calculateCriticalRateFromValues({
        level:
            context.level,

        raceName:
            context.character.raceName,

        agility:
            context.calculatedBaseStats["敏捷"],

        luck:
            context.calculatedBaseStats["運"],

        jobMultiplier,

        equipmentCriticalRate:
            context.equipmentBattleStats?.["必殺率"] ?? 0,

        attackCount:
            attackCountResult.value,

        activeSkillIds:
            context.activeSkillIds
    });
}
// =======================================
// 保存キャラクターの罠解除能力
// =======================================

function calculateSavedTrapDisarm()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            savedData.currentJob,
            "罠解除能力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    return calculateTrapDisarmFromValues({
        level:
            context.level,

        raceName:
            context.character.raceName,

        agility:
            context.calculatedBaseStats["敏捷"],

        luck:
            context.calculatedBaseStats["運"],

        jobMultiplier,

        equipmentTrapDisarm:
            context.equipmentBattleStats?.[
                "罠解除能力"
            ] ?? 0,

        activeSkillIds:
            context.activeSkillIds
    });
}
// =======================================
// 保存キャラクターの防御力
// =======================================

function calculateSavedDefense()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            savedData.currentJob,
            "防御力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const attackCountResult =
        calculateSavedAttackCount();

    if(!attackCountResult)
    {
        return null;
    }

    return calculateDefenseFromValues({
        level:
            context.level,

        raceName:
            context.character.raceName,

        vitality:
            context.calculatedBaseStats["体力"],

        jobMultiplier,

        equipmentDefense:
            context.equipmentBattleStats?.[
                "防御力"
            ] ?? 0,

        // 保存時の攻撃回数（下限適用後）
        attackCount:
            attackCountResult.value,

        activeSkillIds:
            context.activeSkillIds
    });
}
// =======================================
// 保存キャラクターの回避能力
// =======================================

function calculateSavedEvasion()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            savedData.currentJob,
            "回避能力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const attackCountResult =
        calculateSavedAttackCount();

    if(!attackCountResult)
    {
        return null;
    }

    return calculateEvasionFromValues({
        level: context.level,
        raceName: context.character.raceName,

        agility:
            context.calculatedBaseStats["敏捷"],

        luck:
            context.calculatedBaseStats["運"],

        jobMultiplier,

        equipmentEvasion:
            context.equipmentBattleStats?.[
                "回避能力"
            ] ?? 0,

        attackCount:
            attackCountResult.value,

        activeSkillIds:
            context.activeSkillIds
    });
}
function calculateSavedMagicHealing()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            savedData.currentJob,
            "魔法回復量"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const attackCountResult =
        calculateSavedAttackCount();

    if(!attackCountResult)
    {
        return null;
    }

    return calculateMagicHealingFromValues({
        level: context.level,
        raceName: context.character.raceName,

        spirit:
            context.calculatedBaseStats["精神"],

        jobMultiplier,

        equipmentMagicHealing:
            context.equipmentBattleStats?.[
                "魔法回復量"
            ] ?? 0,

        attackCount:
            attackCountResult.value,

        activeSkillIds:
            context.activeSkillIds
    });
}
// =======================================
// 保存キャラクターの魔法防御力
// =======================================

function calculateSavedMagicDefense()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            savedData.currentJob,
            "魔法防御力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const attackCountResult =
        calculateSavedAttackCount();

    const magicHealingResult =
        calculateSavedMagicHealing();

    if(
        !attackCountResult ||
        !magicHealingResult
    )
    {
        return null;
    }

    return calculateMagicDefenseFromValues({
        level:
            context.level,

        raceName:
            context.character.raceName,

        spirit:
            context.calculatedBaseStats["精神"],

        jobMultiplier,

        equipmentMagicDefense:
            context.equipmentBattleStats?.[
                "魔法防御力"
            ] ?? 0,

        attackCount:
            attackCountResult.value,

        magicHealing:
            magicHealingResult.value,

        activeSkillIds:
            context.activeSkillIds
    });
}
// =======================================
// 保存キャラクターの魔法攻撃力
// =======================================

function calculateSavedMagicAttack()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            savedData.currentJob,
            "魔法攻撃力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const attackCountResult =
        calculateSavedAttackCount();

    const magicHealingResult =
        calculateSavedMagicHealing();

    if(!attackCountResult || !magicHealingResult)
    {
        return null;
    }

    return calculateMagicAttackFromValues({
        level: context.level,
        raceName: context.character.raceName,

        intelligence:
            context.calculatedBaseStats["知恵"],

        jobMultiplier,

        equipmentMagicAttack:
            context.equipmentBattleStats?.[
                "魔法攻撃力"
            ] ?? 0,

        attackCount:
            attackCountResult.value,

        magicHealing:
            magicHealingResult.value,

        activeSkillIds:
            context.activeSkillIds
    });
}
// =======================================
// 保存キャラクターの攻撃力
// =======================================

function calculateSavedAttackPower()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            savedData.currentJob,
            "攻撃力"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    // 保存キャラクターの戦闘用スキル
    const battleSkills =
        getSavedBattleActiveSkills();

    if(!battleSkills)
    {
        return null;
    }

    // 保存キャラクターの変換元
    const magicAttackResult =
        calculateSavedMagicAttack();

    const magicHealingResult =
        calculateSavedMagicHealing();

    const defenseResult =
        calculateSavedDefense();

    if(
        !magicAttackResult ||
        !magicHealingResult ||
        !defenseResult
    )
    {
        return null;
    }

    return calculateAttackPowerFromValues({
        level:
            context.level,

        raceName:
            context.character.raceName,

        strength:
            context.calculatedBaseStats["力"],

        jobMultiplier,

        equipmentAttack:
            context.equipmentBattleStats?.[
                "攻撃力"
            ] ?? 0,

        magicAttack:
            magicAttackResult.value,

        magicHealing:
            magicHealingResult.value,

        defense:
            defenseResult.value,

        isUnarmed:
            context.isUnarmed,

        oppositeGenderCount:
            savedData.partySettings
                ?.oppositeGenderCount ?? 0,

        activeSkillIds:
            battleSkills.active
    });
}
// =======================================
// 保存キャラクターの命中精度
// =======================================

function calculateSavedAccuracy()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            savedData.currentJob,
            "命中精度"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    // 保存キャラクターの戦闘用スキル
    const battleSkills =
        getSavedBattleActiveSkills();

    if(!battleSkills)
    {
        return null;
    }

    // 保存キャラクターの変換元
    const attackPowerResult =
        calculateSavedAttackPower();

    const magicAttackResult =
        calculateSavedMagicAttack();

    const magicHealingResult =
        calculateSavedMagicHealing();

    const defenseResult =
        calculateSavedDefense();

    if(
        !attackPowerResult ||
        !magicAttackResult ||
        !magicHealingResult ||
        !defenseResult
    )
    {
        return null;
    }

    return calculateAccuracyFromValues({
        level:
            context.level,

        raceName:
            context.character.raceName,

        strength:
            context.calculatedBaseStats["力"],

        agility:
            context.calculatedBaseStats["敏捷"],

        jobMultiplier,

        equipmentAccuracy:
            context.equipmentBattleStats?.[
                "命中精度"
            ] ?? 0,

        equipmentAttack:
            context.equipmentBattleStats?.[
                "攻撃力"
            ] ?? 0,

        magicAttack:
            magicAttackResult.value,

        magicHealing:
            magicHealingResult.value,

        defense:
            defenseResult.value,

        attackPower:
            attackPowerResult.value,

        activeSkillIds:
            battleSkills.active
    });
}
// =======================================
// 保存キャラクターの最大HP
// =======================================

function calculateSavedMaxHP()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    const jobMultiplier =
        getJobBattleStatMultiplier(
            savedData.currentJob,
            "最大HP"
        );

    if(jobMultiplier === null)
    {
        return null;
    }

    const battleSkills =
        getSavedBattleActiveSkills();

    if(!battleSkills)
    {
        return null;
    }

    // ===================================
    // 保存キャラクターの変換元
    // ===================================

    const magicAttackResult =
        calculateSavedMagicAttack();

    const magicHealingResult =
        calculateSavedMagicHealing();

    const defenseResult =
        calculateSavedDefense();

    const evasionResult =
        calculateSavedEvasion();

    const attackPowerResult =
        calculateSavedAttackPower();

    if(
        !magicAttackResult ||
        !magicHealingResult ||
        !defenseResult ||
        !evasionResult ||
        !attackPowerResult
    )
    {
        return null;
    }

    return calculateMaxHPFromValues({
        level:
            context.level,

        raceName:
            context.character.raceName,

        vitality:
            context.calculatedBaseStats["体力"],

        jobMultiplier,

        equipmentMaxHP:
            context.equipmentBattleStats?.[
                "最大HP"
            ] ?? 0,

        magicAttack:
            magicAttackResult.value,

        magicHealing:
            magicHealingResult.value,

        defense:
            defenseResult.value,

        evasion:
            evasionResult.value,

        attackPower:
            attackPowerResult.value,

        sameGenderCount:
            savedData.partySettings
                ?.sameGenderCount ?? 0,

        hasLeonAura:
            savedData.partySettings
                ?.leon === true,

        activeSkillIds:
            battleSkills.active
    });
}
// =======================================
// 追加ダメージ：計算本体
// =======================================

function calculateAdditionalDamageFromValues({
    level,
    strength,
    agility,
    equipmentDamage,
    activeSkillIds
})
{
    let base =
        Number(equipmentDamage) || 0;

    const activeIds = new Set(
        (activeSkillIds ?? []).map(Number)
    );

    let skillMultiplier = 1;

    const shiftChange =
        activeIds.has(11000);

    for(const skill of skillData)
    {
        if(!activeIds.has(Number(skill.id)))
        {
            continue;
        }

        for(const effect of skill["効果詳細"] ?? [])
        {
            const target = effect["対象"];
            const modifier = effect["修飾タイプ"];
            const value = Number(effect["効果"]);

            if(!Number.isFinite(value))
            {
                continue;
            }

            if(
                target === "追加ダメージ" &&
                modifier === "加算"
            )
            {
                base += value;
            }

            if(
                target === "追加ダメージ倍率" &&
                modifier === "乗算"
            )
            {
                skillMultiplier *= value;
            }
        }
    }

    const statFactor = shiftChange
        ? calculateAgilityAdditionalDamageFactor(
            agility
        )
        : calculateStrengthAdditionalDamageFactor(
            strength
        );

    const multiplier =
        ((Number(level) || 1) + 40) *
        statFactor *
        skillMultiplier;

    const value =
        Math.round(base * multiplier);

    return {
        base,
        multiplier,
        value,
        shiftChange
    };
}
// =======================================
// 保存データの追加ダメージを独立計算
// =======================================

function calculateSavedAdditionalDamage()
{
    const savedData =
        getComparisonCharacterData();

    if(!savedData)
    {
        return null;
    }

    const context =
        createSavedCharacterBaseContext(
            savedData
        );

    if(!context)
    {
        return null;
    }

    return calculateAdditionalDamageFromValues({
        level:
            context.level,

        strength:
            context.calculatedBaseStats["力"],

        agility:
            context.calculatedBaseStats["敏捷"],

        equipmentDamage:
            context.equipmentBattleStats[
                "追加ダメージ"
            ] ?? 0,

        activeSkillIds:
            context.activeSkillIds
    });
}
// =======================================
// 現在の追加ダメージを更新
// =======================================

function updateAdditionalDamageCalculated()
{
    updateCalculatedBaseStats();

    state.additionalDamageCalculated =
        calculateAdditionalDamageFromValues({
            level: state.level,

            strength:
                state.calculatedBaseStats["力"],

            agility:
                state.calculatedBaseStats["敏捷"],

            equipmentDamage:
                state.equipmentBattleStats?.[
                    "追加ダメージ"
                ] ?? 0,

            activeSkillIds:
                state.activeSkillIds
        });
}
// =======================================
// 基本能力値：保存値との比較表示
// =======================================

function createBaseStatComparison(
    statName,
    currentValue,
    savedContext
)
{
    if(!savedContext)
    {
        return null;
    }

    const savedValue =
        Number(
            savedContext.calculatedBaseStats?.[
                statName
            ]
        );

    const current =
        Number(currentValue);

    if(
        !Number.isFinite(savedValue) ||
        !Number.isFinite(current)
    )
    {
        return null;
    }

    const difference =
        current - savedValue;

    // 合計値が同じなら表示しない
    if(difference === 0)
    {
        return null;
    }

    const bonus =
        savedContext.equipmentBaseStatBonuses?.[
            statName
        ] ?? {
            applied: 0,
            total: 0
        };

    const applied =
        Number(bonus.applied) || 0;

    const total =
        Number(bonus.total) || 0;

    const signed = value =>
        value > 0
            ? `+${value}`
            : String(value);

    // 補正値
    let bonusText =
        signed(applied);

    // 上下限を無視した補正値
    if(Math.abs(total) > 10)
    {
        bonusText +=
            ` / ${signed(total)}`;
    }

    const comparison =
        document.createElement("span");

    comparison.className =
        "output-battle-stat-comparison";

    comparison.textContent =
        `← ${savedValue} ` +
        `(${bonusText}) ` +
        `[${signed(difference)}]`;

    return comparison;
}
// =======================================
// 基本能力値の表示
// =======================================

function updateOutputBaseStats()
{
    // 表示前に最終基本能力値を更新
    updateCalculatedBaseStats();
// 保存キャラクターの基本能力値
const savedData =
    getComparisonCharacterData();

const savedContext =
    savedData
        ? createSavedCharacterBaseContext(
            savedData
        )
        : null;
    const area =
        document.getElementById(
            "outputBaseStats"
        );

    if(!area) return;
    
    const settings = [
        ["strength", "力"],
        ["intelligence", "知恵"],
        ["spirit", "精神"],
        ["vitality", "体力"],
        ["agility", "敏捷"],
        ["luck", "運"]
    ];

    area.replaceChildren();

    settings.forEach(
        ([key, name]) =>
        {
            const input =
                Number(state[key]) || 0;

            const bonus =
                state.equipmentBaseStatBonuses?.[
                    name
                ] ?? {
                    total: 0,
                    applied: 0
                };

            const applied =
                Number(bonus.applied) || 0;

            const actual =
                Number(bonus.total) || 0;

            const total =
                state.calculatedBaseStats[name];
            
            const row =
                document.createElement("div");

            row.className =
                "output-base-stat-row";

            const label =
                document.createElement("span");

            label.className =
                "output-base-stat-name";

            label.textContent = name;

            const values =
                document.createElement("div");

            values.className =
                "output-base-stat-values";

            const totalSpan =
                document.createElement("span");

            totalSpan.className =
                "output-base-stat-total";

            totalSpan.textContent =
                String(total);

            const detail =
                document.createElement("span");

            detail.className =
                "output-base-stat-detail";

            const appliedText =
                applied >= 0
                    ? `+${applied}`
                    : String(applied);

            detail.textContent =
                `(${input}${appliedText})`;

            values.append(
                totalSpan,
                detail
            );

            if(actual !== applied)
            {
                const actualSpan =
                    document.createElement("span");

                actualSpan.className =
                    "output-base-stat-actual";

                const actualText =
                    actual >= 0
                        ? `+${actual}`
                        : String(actual);

                actualSpan.textContent =
                    `(${actualText})`;

                values.appendChild(
                    actualSpan
                );
            }

            row.append(
                label,
                values
            );

            // ===================================
            // 保存キャラクターとの比較表示
            // ===================================

            const comparison =
                createBaseStatComparison(
                    name,
                    total,
                    savedContext
                );

            if(comparison)
            {
                row.appendChild(
                    comparison
                );
            }

            area.appendChild(row);
        }
    );
}
// =======================================
// パーティ設定UI
// =======================================

function createPartySettingsControls()
{
    const area =
        document.getElementById(
            "partySettingsContent"
        );

    if(!area)
    {
        return;
    }

    // 二重生成を防止
    if(area.dataset.initialized === "true")
    {
        return;
    }

    area.dataset.initialized = "true";

    const party = state.partySettings;

    // ===================================
    // 共通：1行生成
    // ===================================

    function createRow(labelText, control)
    {
        const row =
            document.createElement("div");

        row.className =
            "party-setting-row";

        const label =
            document.createElement("label");

        label.className =
            "party-setting-label";

        label.textContent = labelText;

        label.htmlFor = control.id;

        row.append(label, control);

        area.appendChild(row);

        return row;
    }

    // ===================================
    // 共通：数値選択
    // ===================================

    function createNumberSelect(
        id,
        label,
        min,
        max,
        value,
        onChange,
        placeholder = false
    )
    {
        const select =
            document.createElement("select");

        select.id = id;
        select.className =
            "party-setting-select";

        function fillOptions(
            minValue,
            maxValue,
            selectedValue
        )
        {
            select.replaceChildren();

            if(placeholder)
            {
                select.add(
                    new Option(
                        "選択してください",
                        ""
                    )
                );
            }

            for(
                let i = minValue;
                i <= maxValue;
                i++
            )
            {
                select.add(
                    new Option(
                        String(i),
                        String(i)
                    )
                );
            }

            select.value =
                selectedValue == null
                    ? ""
                    : String(selectedValue);
        }

        fillOptions(min, max, value);

        select.addEventListener(
            "change",
            () =>
            {
                onChange(
                    select.value === ""
                        ? null
                        : Number(select.value)
                );
            }
        );

        const row =
            createRow(label, select);

        return {
            select,
            row,
            fillOptions
        };
    }

    // ===================================
    // ① PT人数
    // ===================================

    const partySizeControl =
        createNumberSelect(
            "partySizeSelect",
            "PT人数",
            1,
            6,
            party.partySize,
            value =>
            {
                party.partySize = value;

                // 隊列は必ずリセット
                party.position = null;

                updatePartySettingsUI();
            }
        );

    // ===================================
    // ② 前から数えた隊列
    // ===================================

    const positionControl =
        createNumberSelect(
            "partyPositionSelect",
            "前から数えた隊列",
            1,
            party.partySize,
            party.position,
value =>
{
    party.position = value;

    document.getElementById(
        "partyPositionSelect"
    )?.classList.toggle(
        "party-position-unselected",
        value == null
    );
},
            true
        );

    // ===================================
    // ③ Lv70以上の賢者
    // ===================================

    const sageSelect =
        document.createElement("select");

    sageSelect.id = "partySageSelect";
    sageSelect.className =
        "party-setting-select";

    [
        ["いない", "none"],
        ["非マスターがいる", "normal"],
        ["賢者マスターがいる", "master"]
    ].forEach(
        ([label, value]) =>
        {
            sageSelect.add(
                new Option(label, value)
            );
        }
    );

    sageSelect.value = party.sage;

    sageSelect.addEventListener(
        "change",
        () =>
        {
            party.sage = sageSelect.value;
        }
    );

    createRow(
        "Lv70以上の賢者がいる",
        sageSelect
    );

    // ===================================
    // 共通：チェックボックス
    // ===================================

    function createCheckbox(
        id,
        label,
        key
    )
    {
        const checkbox =
            document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.id = id;
        checkbox.className =
            "party-setting-checkbox";

        checkbox.checked = party[key];

        checkbox.addEventListener(
            "change",
            () =>
            {
                party[key] = checkbox.checked;

                const manualKey =
                    "manual" +
                    key.charAt(0).toUpperCase() +
                    key.slice(1);

                party[manualKey] =
                    checkbox.checked;
            }
        );

        return {
            checkbox,
            row: createRow(label, checkbox)
        };
    }

    // ===================================
    // ④ 特定NPC
    // ===================================

    createCheckbox(
        "partyLeonCheck",
        "Lv200のロードレオンがいる",
        "leon"
    );

    createCheckbox(
        "partyLilinaCheck",
        "Lv130のリリーナがいる",
        "lilina"
    );

    createCheckbox(
        "partyGeorgCheck",
        "Lv150のゲオルグがいる",
        "georg"
    );

    // ===================================
    // ⑤ ハッピーラビット
    // ===================================

    createNumberSelect(
        "partyRabbitSelect",
        "ハッピーラビットLv99の数（自身除く）",
        0,
        party.partySize - 1,
        party.happyRabbitCount,
        value =>
        {
            party.happyRabbitCount = value;
        }
    );

    // ===================================
    // ⑥ 条件付き人数
    // ===================================

    createNumberSelect(
        "partyElfSelect",
        "エルフ・ダークエルフの数（自身除く）",
        0,
        party.partySize - 1,
        party.elfCount,
        value =>
        {
            party.elfCount = value;
        }
    );

    createNumberSelect(
        "partySameGenderSelect",
        "同性の味方の数（自身除く）",
        0,
        party.partySize - 1,
        party.sameGenderCount,
        value =>
        {
            party.sameGenderCount = value;
            updateActiveSkills();
            updateCharacterBasicOutput();
        }
    );

createNumberSelect(
    "partyOppositeGenderSelect",
    "異性の味方の数",
    0,
    party.partySize - 1,
    party.oppositeGenderCount,
    value =>
    {
        party.oppositeGenderCount = value;

        // 異性人数条件をスキルに反映
        updateActiveSkills();

        // 出力表示を更新
        updateCharacterBasicOutput();
    }
);
    
    updatePartySettingsUI();
}
// =======================================
// パーティ設定の状態更新
// =======================================

function updatePartySettingsUI()
{
    const party = state.partySettings;

    if(!party)
    {
        return;
    }

    const npc = state.npc;
    const level = Number(state.level);

    // ===================================
    // ① 人数に応じた選択肢更新
    // ===================================

    const limit = party.partySize - 1;

    function updateNumberSelect(
        id,
        min,
        max,
        value,
        placeholder = false
    )
    {
        const select =
            document.getElementById(id);

        if(!select)
        {
            return;
        }

        select.replaceChildren();

        if(placeholder)
        {
            select.add(
                new Option(
                    "選択してください",
                    ""
                )
            );
        }

        for(let i = min; i <= max; i++)
        {
            select.add(
                new Option(String(i), String(i))
            );
        }

        select.value =
            value == null
                ? ""
                : String(value);
    }

    updateNumberSelect(
        "partyPositionSelect",
        1,
        party.partySize,
        party.position,
        true
    );
// 未選択時だけ文字色を薄くする
document.getElementById(
    "partyPositionSelect"
)?.classList.toggle(
    "party-position-unselected",
    party.position == null
);
    // 人数が減った場合は値も調整
    [
        ["happyRabbitCount", "partyRabbitSelect"],
        ["elfCount", "partyElfSelect"],
        ["sameGenderCount", "partySameGenderSelect"],
        ["oppositeGenderCount", "partyOppositeGenderSelect"]
    ].forEach(
        ([key, id]) =>
        {
            party[key] = Math.max(
                0,
                Math.min(limit, party[key])
            );

            updateNumberSelect(
                id,
                0,
                limit,
                party[key]
            );
        }
    );

    // ===================================
    // ② 特定NPCの自動判定
    // ===================================

    const npcSettings = [
        {
            name: "ロードレオン",
            key: "leon",
            id: "partyLeonCheck",
            requiredLevel: 200
        },
        {
            name: "リリーナ",
            key: "lilina",
            id: "partyLilinaCheck",
            requiredLevel: 130
        },
        {
            name: "ゲオルグ",
            key: "georg",
            id: "partyGeorgCheck",
            requiredLevel: null
        }
    ];

    npcSettings.forEach(
        setting =>
        {
            const checkbox =
                document.getElementById(
                    setting.id
                );

            if(!checkbox)
            {
                return;
            }

            const isSelf =
                npc === setting.name;

            const row =
                checkbox.closest(
                    ".party-setting-row"
                );

            row.hidden = isSelf;

            const manualKey =
                "manual" +
                setting.key.charAt(0).toUpperCase() +
                setting.key.slice(1);

            if(isSelf)
            {
                // ゲオルグ本人は常にOFF
                party[setting.key] =
                    setting.requiredLevel === null
                        ? false
                        : level >= setting.requiredLevel;
            }
            else
            {
                party[setting.key] =
                    party[manualKey];
            }

            checkbox.checked =
                party[setting.key];
        }
    );

    // ===================================
    // ③ スキル所持条件
    // ===================================

    const acquiredIds = new Set(
        (state.acquiredSkillIds ?? [])
            .map(Number)
    );

    const skillConditions = [
        ["partyElfSelect", 33315],
        ["partySameGenderSelect", 31601],
        ["partyOppositeGenderSelect", 31602]
    ];

    skillConditions.forEach(
        ([id, skillId]) =>
        {
            const select =
                document.getElementById(id);

            if(!select)
            {
                return;
            }

            const row =
                select.closest(
                    ".party-setting-row"
                );

            row.hidden =
                !acquiredIds.has(skillId);
        }
    );
}
// =======================================
// 対象に関連するスキルを取得
// =======================================

function getSkillsByEffectTarget(
    target,
    category = null
)
{
    return skillData.filter(skill =>
    {
        // -----------------------------------
        // スキル分類
        // -----------------------------------

        if(category)
        {
            const categories =
                Array.isArray(skill.スキル分類)
                    ? skill.スキル分類
                    : [skill.スキル分類];

            if(!categories.includes(category))
            {
                return false;
            }
        }

        // -----------------------------------
        // 効果対象
        // -----------------------------------

        const effects =
            skill.効果詳細 ?? [];

        return Array.isArray(effects) &&
            effects.some(
                effect =>
                    effect.対象 === target
            );
    });
}
// =======================================
// 装備枠に関連するスキル
// =======================================

function getEquipmentSlotSkills()
{
    return skillData.filter(
        skill =>
        {
            const categories =
                Array.isArray(skill.スキル分類)
                    ? skill.スキル分類
                    : [skill.スキル分類];

            return categories.includes(
                "装備枠"
            );
        }
    );
}
// =======================================
// スキル逆引きポップアップ
// =======================================

let skillReversePanel = null;
let skillReverseCleanup = null;


// =======================================
// ポップアップを閉じる
// =======================================

function closeSkillReversePanel()
{
    if(skillReverseCleanup)
    {
        skillReverseCleanup();
        skillReverseCleanup = null;
    }

    skillReversePanel?.remove();
    skillReversePanel = null;
}


// =======================================
// 関連スキルの所持・有効状態
// =======================================

function getReverseSkillStatus(
    skillId,
    statName = null,
    battleStatus = null
)
{
    const id = Number(skillId);

    // ===================================
    // 未獲得
    // ===================================

    const isAcquired =
        (state.acquiredSkillIds ?? [])
            .some(x => Number(x) === id);

if(!isAcquired)
{
    // ロードレオンのパーティ支援
    if(
        id === 60301 &&
        state.partySettings?.leon === true
    )
    {
        return "party";
    }

    return "missing";
}
    
    // ===================================
    // 戦闘用の最終判定
    // ===================================

    const status =
        battleStatus ??
        getCurrentReverseBattleSkillStatus();

    if(status?.inactive.has(id))
    {
        return "inactive";
    }

    // ===================================
    // 必殺率最大値の上書き優先順位
    // ===================================

    if(statName === "必殺率")
    {
        const maximumResult =
            calculateCriticalRateMaximum(
                status
                    ? [...status.active]
                    : state.activeSkillIds
            );

        if(
            maximumResult.overwrittenSkillIds
                .includes(id)
        )
        {
            return "inactive";
        }
    }

    // ===================================
    // 有効
    // ===================================

    if(status)
    {
        return status.active.has(id)
            ? "active"
            : "inactive";
    }

    // 判定結果を取得できない場合
    return (state.activeSkillIds ?? [])
        .some(x => Number(x) === id)
            ? "active"
            : "inactive";
}
// =======================================
// スキル逆引き：現在使用中の取得元判定
// =======================================

function isCurrentSkillSource(source)
{
    const fixedEquipment =
        state.fixedEquipment ?? [];

    const sourceId =
        String(
            source.id ??
            source.itemId ??
            ""
        );

    switch(source.category)
    {
        // ===================================
        // 種族
        // ===================================

        case "種族":
            return fixedEquipment.some(
                item =>
                    item.type === "race" &&
                    String(item.id) === sourceId
            );

        // ===================================
        // 職業
        // ===================================

        case "職業":
            return fixedEquipment.some(
                item =>
                    (
                        item.type === "currentJob" ||
                        item.type === "previousJob"
                    ) &&
                    String(item.id) === sourceId
            );

        // ===================================
        // 個性1・個性2
        // ===================================

        case "個性1":
            return fixedEquipment.some(
                item =>
                    item.type === "personality1" &&
                    String(item.id) === sourceId
            );

        case "個性2":
            return fixedEquipment.some(
                item =>
                    item.type === "personality2" &&
                    String(item.id) === sourceId
            );

        // ===================================
        // 魔造素材
        // ===================================

case "魔造":
    return (
        state.materialCalculated?.itemId != null &&
        String(state.materialCalculated.itemId) ===
            sourceId
    );
            
        default:
            return false;
// ===================================
// 通常装備・固有装備
// ===================================

case "装備":
{
    const itemId =
        String(source.itemId ?? "");

    // 固有装備
    const fixedMatch =
        fixedEquipment.some(
            item =>
                item.type === "item" &&
                String(item.id) === itemId
        );

    if(fixedMatch)
    {
        return true;
    }

    // 通常装備
    return (state.equipment ?? []).some(
        (equipment, index) =>
        {
            // 装備枠外は除外
            if(index >= state.equipmentSlots)
            {
                return false;
            }

            // 装備条件未達成は除外
            if(!isNormalEquipmentEffective(index))
            {
                return false;
            }

            return (
                String(equipment.itemId) ===
                itemId
            );
        }
    );
}

// ===================================
// 超レア称号
// ===================================

case "超レア":
{
    const sourceId =
        String(source.id ?? "");

    // 固有装備
    const fixedMatch =
        (state.fixedEquipment ?? []).some(
            item =>
                item.superRareId != null &&
                String(item.superRareId) === sourceId
        );

    if(fixedMatch)
    {
        return true;
    }
// ===================================
// 魔造素材の超レア称号
// ===================================

const materialSuperRareId =
    state.materialCalculated?.superRareId;

if(
    materialSuperRareId != null &&
    String(materialSuperRareId) === sourceId
)
{
    return true;
}

    // 通常装備
    return (state.equipment ?? []).some(
        (equipment, index) =>
        {
            if(index >= state.equipmentSlots)
            {
                return false;
            }

            if(!isNormalEquipmentEffective(index))
            {
                return false;
            }

            return (
                equipment.superRareId != null &&
                String(equipment.superRareId) === sourceId
            );
        }
    );
}
// ===================================
// ゴーレム改造
// ===================================

case "ゴーレム改造":
{
    const sourceId =
        String(source.id ?? "");

    return (state.golemMods ?? []).some(
        mod =>
            String(
                typeof mod === "object"
                    ? mod.id
                    : mod
            ) === sourceId
    );
}
            
// ===================================
// NPC固有装備
// ===================================

case "NPC":
{
    // ユーザーメイクではNPC取得元を強調しない
    if(
        !state.npc ||
        state.npc === "ユーザーメイク"
    )
    {
        return false;
    }

    // NPC名の一致
    if(source.name !== state.npc)
    {
        return false;
    }

    // 現在の固有装備に存在するか
    return (state.fixedEquipment ?? []).some(
        item =>
            item.type === "item" &&
            String(item.id) ===
                String(source.itemId)
    );
}
            
        }

}
// =======================================
// スキル取得元のツールチップ情報
// =======================================

function getSkillReverseSourceTooltip(source)
{
    const category =
        source.category;

    // ===================================
    // 装備・魔造・個性
    // ===================================

    if(
        [
            "装備",
            "魔造",
            "個性1",
            "個性2"
        ].includes(category)
    )
    {
        const item =
            itemData.find(
                x =>
                    String(x.id) ===
                    String(source.itemId)
            );

        if(!item)
        {
            return null;
        }

        return {
            type: "item",
            id: item.id,
            name: item.装備名
        };
    }

    // ===================================
    // 超レア
    // ===================================

    if(category === "超レア")
    {
        return {
            type: "superRare",
            id: source.id,
            name: source.name
        };
    }

    // ===================================
    // 種族
    // ===================================

    if(category === "種族")
    {
        return {
            type: "race",
            id: source.id,
            name: source.name
        };
    }

    // ===================================
    // ゴーレム改造
    // ===================================

    if(category === "ゴーレム改造")
    {
        return {
            type: "golem",
            id: source.id,
            name: source.name
        };
    }

    // ===================================
    // 職業
    // ===================================

    if(category === "職業")
    {
        return {
            type:
                source.skillType === "passive"
                    ? "previousJob"
                    : "currentJob",

            id: source.id,
            name: source.name
        };
    }


    return null;
}
// =======================================
// スキル逆引きのタッチ操作判定
// =======================================

function isSkillReverseTouch(event)
{
    if(event.detail === 0)
    {
        // キーボード操作
        return false;
    }

    return (
        event.pointerType === "touch" ||
        window.matchMedia(
            "(hover: none) and (pointer: coarse)"
        ).matches
    );
}
// =======================================
// 逆引きポップアップを開く
// =======================================

function openSkillReversePanel(
    title,
    skills,
    anchor
)
{
    closeSkillReversePanel();

    const panel =
        document.createElement("div");

    panel.className =
        "skill-reverse-panel";

    panel.setAttribute(
        "role",
        "dialog"
    );

    panel.setAttribute(
        "aria-label",
        `${title}の関連スキル`
    );

    const heading =
        document.createElement("h3");

    heading.textContent =
        `${title}：関連スキル`;

    const content =
        document.createElement("div");

    content.className =
        "skill-reverse-content";

// ===================================
// スキル一覧のスクロール位置
// ===================================

let skillListScrollTop = 0;
// スマホで詳細確認中のスキル
let previewedSkillId = null;
// スマホで詳細確認中の取得元
let previewedSourceElement = null;

// 取得元ツールチップを閉じる
function closeSourceTooltip()
{
    sourceTooltipPinned = false;
    previewedSourceElement = null;

    clearTimeout(tooltipHideTimer);
    clearTimeout(skillTooltipHideTimer);

    const tooltip =
        document.getElementById("tooltip");

    const skillTooltip =
        document.getElementById("skillTooltip");

    tooltip.style.display = "none";
    skillTooltip.style.display = "none";

    tooltipVisible = false;
}
    const actions =
        document.createElement("div");

    actions.className =
        "skill-reverse-actions";

    const backButton =
        document.createElement("button");

    backButton.type = "button";
    backButton.textContent = "戻る";
    backButton.hidden = true;

    const closeButton =
        document.createElement("button");

    closeButton.type = "button";
    closeButton.textContent = "閉じる";

    closeButton.addEventListener(
        "click",
        closeSkillReversePanel
    );

    actions.append(
        backButton,
        closeButton
    );

    panel.append(
        heading,
        content,
        actions
    );

    document.body.appendChild(panel);

    skillReversePanel = panel;
const tooltip =
    document.getElementById("tooltip");

const skillTooltip =
    document.getElementById("skillTooltip");

// ツールチップ内のクリックを外側クリックとして扱わない
function protectTooltipClick(event)
{
    if(sourceTooltipPinned)
    {
        event.stopPropagation();
    }
}

tooltip.addEventListener(
    "pointerdown",
    protectTooltipClick
);

skillTooltip.addEventListener(
    "pointerdown",
    protectTooltipClick
);
    // ===================================
    // スキル一覧
    // ===================================

    function showSkillList()
    {
previewedSkillId = null;
previewedSourceElement = null;

document.getElementById(
    "tooltip"
).style.display = "none";

document.getElementById(
    "skillTooltip"
).style.display = "none";
        heading.textContent =
            `${title}：関連スキル`;

        backButton.hidden = true;

        content.replaceChildren();
// ===================================
// 必殺率：成長スキルの注釈
// ===================================

if(title === "必殺率")
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const jobMultiplier =
        currentJob
            ? getJobBattleStatMultiplier(
                currentJob.id,
                "必殺率"
            )
            : null;

    if(jobMultiplier === 0)
    {
        const note =
            document.createElement("div");

        note.className =
            "skill-reverse-note";

        note.textContent =
            "※盗賊・狩人・忍者以外の職業は" +
            "成長スキルで必殺率が変動しません";

        content.appendChild(note);
    }
}
        if(skills.length === 0)
        {
            content.textContent =
                "関連するスキルがありません";

            return;
        }
// 逆引き表示時に一度だけ最終判定
const battleStatus =
    getCurrentReverseBattleSkillStatus();
        skills.forEach(
            skill =>
            {
                const button =
                    document.createElement("button");

                button.type = "button";

                button.className =
                    "skill-reverse-skill";

const status =
    getReverseSkillStatus(
        skill.id,
        title,
        battleStatus
    );
                button.classList.add(
                    `skill-reverse-${status}`
                );

button.textContent =
    skill.スキル名;

// ===================================
// スキル詳細ツールチップ
// ===================================

button.addEventListener(
    "mouseenter",
    event =>
    {
        // 詳細情報がない場合も表示
        const description =
            skill.詳細 ?? "詳細情報なし";

        showSkillTooltip(
            description,
            event.currentTarget
        );
    }
);

button.addEventListener(
    "mouseleave",
    scheduleHideSkillTooltip
);

// ===================================
// スキルをクリック
// ===================================

button.addEventListener(
    "click",
    event =>
    {
        const isTouch =
            isSkillReverseTouch(event);

        // ===================================
        // スマホ：1回目は詳細を表示
        // ===================================

        if(
            isTouch &&
            previewedSkillId !== Number(skill.id)
        )
        {
            previewedSkillId =
                Number(skill.id);

            // 前の詳細を閉じる
            document.getElementById(
                "skillTooltip"
            ).style.display = "none";

            showSkillTooltip(
                skill.詳細 ?? "詳細情報なし",
                event.currentTarget
            );

            return;
        }

        // ===================================
        // PC：1回で選択
        // スマホ：2回目で選択
        // ===================================

        previewedSkillId = null;

        document.getElementById(
            "skillTooltip"
        ).style.display = "none";

        showSkillSources(skill);
    }
);
                content.appendChild(button);
            }
        );
    }

    // ===================================
    // 取得元一覧
    // ===================================

function showSkillSources(skill)
{
previewedSkillId = null;
previewedSourceElement = null;

document.getElementById(
    "tooltip"
).style.display = "none";

document.getElementById(
    "skillTooltip"
).style.display = "none";
    // 現在のスクロール位置を保存
    skillListScrollTop =
        panel.scrollTop;

    heading.textContent =
        skill.スキル名;

        backButton.hidden = false;

        content.replaceChildren();

        const sources =
            skillReverseIndex?.get(
                Number(skill.id)
            ) ?? [];

        const categories = [
            "装備",
            "超レア",
            "種族",
            "NPC",
            "魔造",
            "ゴーレム改造",
            "職業",
            "個性1",
            "個性2"
        ];

        if(sources.length === 0)
        {
            content.textContent =
                "登録された取得元がありません";

            return;
        }

        categories.forEach(
            category =>
            {
                const entries =
                    sources.filter(
                        source =>
                            source.category === category
                    );

                if(entries.length === 0)
                {
                    return;
                }

                const section =
                    document.createElement("section");

                const sectionHeading =
                    document.createElement("h4");

                sectionHeading.textContent =
                    category;

                section.appendChild(
                    sectionHeading
                );

                // 同じ取得元の重複を除去
                const displayed = new Set();

                entries.forEach(
                    source =>
                    {
                        const key =
                            category === "NPC"
                                ? source.name
                                : String(
                                    source.id ??
                                    source.itemId ??
                                    source.name
                                );

                        if(displayed.has(key))
                        {
                            return;
                        }

                        displayed.add(key);

                        const row =
                            document.createElement("div");

                        row.className =
                            "skill-reverse-source";

                        row.textContent =
                            source.name;
// 現在使用中の取得元を強調
if(isCurrentSkillSource(source))
{
    row.classList.add(
        "skill-reverse-source-current"
    );
}
// ===================================
// 取得元のツールチップ
// ===================================

const tooltipItem =
    getSkillReverseSourceTooltip(
        source
    );

if(tooltipItem)
{
    row.classList.add(
        "skill-reverse-source-hover"
    );

    // キーボードでも詳細を開けるように
    row.tabIndex = 0;
    row.setAttribute(
        "role",
        "button"
    );

    row.setAttribute(
        "aria-label",
        `${source.name}の詳細`
    );


    // ===================================
    // クリック
    // ===================================

row.addEventListener(
    "click",
    event =>
    {
        event.stopPropagation();

        // 同じ取得元をクリックした場合は閉じる
        if(
            sourceTooltipPinned &&
            previewedSourceElement === row
        )
        {
            closeSourceTooltip();
            return;
        }

        // 別の取得元をクリック
        closeSourceTooltip();

        previewedSourceElement = row;
        sourceTooltipPinned = true;
clearTimeout(tooltipHideTimer);
clearTimeout(skillTooltipHideTimer);
        showTooltip(
            tooltipItem,
            event.clientX,
            event.clientY,
            row
        );
    }
);

    // ===================================
    // キーボード操作
    // ===================================

row.addEventListener(
    "keydown",
    event =>
    {
        if(
            event.key !== "Enter" &&
            event.key !== " "
        )
        {
            return;
        }

        event.preventDefault();

        row.click();
    }
);
}
// 装備条件NGの表示
                        if(category === "装備")
                        {
                            const item =
                                itemData.find(
                                    x =>
                                        String(x.id) ===
                                        String(source.itemId)
                                );

                            if(
                                item &&
                                !canEquipItem(
                                    item,
                                    getCurrentEquipmentCharacter()
                                )
                            )
                            {
                                row.classList.add(
                                    "skill-reverse-unavailable"
                                );
                            }
                        }

                        section.appendChild(row);
                    }
                );

                content.appendChild(section);
            }
        );
    }

backButton.addEventListener(
    "click",
    () =>
    {
        showSkillList();

        // 元のスクロール位置へ復元
        panel.scrollTop =
            skillListScrollTop;
    }
);

    // ===================================
    // 表示位置
    // ===================================

    function positionPanel()
    {
        const margin = 8;

        const rect =
            anchor.getBoundingClientRect();

        const width =
            panel.offsetWidth;

        const height =
            panel.offsetHeight;

        const left =
            Math.max(
                margin,
                Math.min(
                    rect.left,
                    window.innerWidth - width - margin
                )
            );

        const below =
            rect.bottom + 4;

        const above =
            rect.top - height - 4;

        const top =
            below + height <=
                window.innerHeight - margin
                ? below
                : above >= margin
                    ? above
                    : margin;

        panel.style.left = `${left}px`;
        panel.style.top = `${top}px`;
    }

    // ===================================
    // 枠外クリック
    // ===================================

function handleOutside(event)
{
    const tooltip =
        document.getElementById("tooltip");

    const skillTooltip =
        document.getElementById("skillTooltip");

    // 逆引きパネル内・ツールチップ内は閉じない
    if(
        panel.contains(event.target) ||
        anchor.contains(event.target) ||
        tooltip?.contains(event.target) ||
        skillTooltip?.contains(event.target)
    )
    {
        return;
    }

    closeSourceTooltip();
    closeSkillReversePanel();
}

    // ===================================
    // Escapeキー
    // ===================================

    function handleKeydown(event)
    {
        if(event.key === "Escape")
        {
            closeSkillReversePanel();

            if(anchor.isConnected)
            {
                anchor.focus();
            }
        }
    }

    window.addEventListener(
        "scroll",
        positionPanel,
        true
    );

    window.addEventListener(
        "resize",
        positionPanel
    );

    document.addEventListener(
        "pointerdown",
        handleOutside,
        true
    );

    document.addEventListener(
        "keydown",
        handleKeydown
    );

    skillReverseCleanup = () =>
    {
        window.removeEventListener(
            "scroll",
            positionPanel,
            true
        );

        window.removeEventListener(
            "resize",
            positionPanel
        );

        document.removeEventListener(
            "pointerdown",
            handleOutside,
            true
        );

        document.removeEventListener(
            "keydown",
            handleKeydown
        );
        tooltip.removeEventListener(
            "pointerdown",
            protectTooltipClick
        );

        skillTooltip.removeEventListener(
            "pointerdown",
            protectTooltipClick
        );

        closeSourceTooltip();
    };

    showSkillList();
    positionPanel();
}
// =======================================
// スキル逆引きボタン生成
// =======================================

function createSkillReverseButton(
    title,
    getSkills
)
{
    const button =
        document.createElement("button");

    button.type = "button";

    button.className =
        "skill-reverse-button";

    button.textContent = "スキル";

    button.setAttribute(
        "aria-label",
        `${title}の関連スキル`
    );

    button.addEventListener(
        "click",
        event =>
        {
            event.stopPropagation();

            // 押した時点で最新のスキルを取得
            const skills = getSkills();

            openSkillReversePanel(
                title,
                skills,
                event.currentTarget
            );
        }
    );

    return button;
}
// =======================================
// 全セーブスロットを取得
// =======================================

function getCharacterSaveSlots()
{
    const saved = readSaveStorage(
        SAVE_STORAGE_KEYS.slots,
        []
    );

    if(!Array.isArray(saved))
    {
        return Array(SAVE_SLOT_COUNT).fill(null);
    }

    return Array.from(
        { length: SAVE_SLOT_COUNT },
        (_, index) => saved[index] ?? null
    );
}


// =======================================
// 指定スロットにキャラクターを保存
// Web Locks対応
// =======================================

async function saveCharacterToSlot(
    slotNumber,
    saveName = undefined
)
{
if(!canPerformManualSaveOperation())
{
    return;
}
// 保存処理中なら新しい要求を受け付けない
if(characterSlotSaveState.busy)
{
    console.warn(
        "[セーブスロット]",
        "保存処理中のため、重複要求を無視しました。"
    );

    return false;
}

characterSlotSaveState.busy = true;
    try
    {

    if(
        !Number.isInteger(slotNumber) ||
        slotNumber < 1 ||
        slotNumber > SAVE_SLOT_COUNT
    )
    {
        return false;
    }

    // 保存対象のキャラクターを取得
    let characterData;

    try
    {
        characterData =
            getCharacterSaveData();
    }
    catch(error)
    {
        console.error(error);

        alert(
            "キャラクターデータの取得に失敗しました。"
        );

        return false;
    }

    // Web Locks非対応時は保存しない
    if(!isLocalSaveWebLocksAvailable())
    {
        alert(
            "このブラウザーでは安全な保存処理を利用できません。"
        );

        return false;
    }

    try
    {
        const success =
            await navigator.locks.request(
                LOCAL_SAVE_LOCK_NAME,
                { mode: "exclusive" },
                () =>
                {
                    // ロック取得後に競合確認
                    if(!canWriteLocalSave())
                    {
                        return false;
                    }

                    if(
                        !checkLocalSaveRevisionBeforeWrite(
                            SAVE_STORAGE_KEYS.slots
                        )
                    )
                    {
                        showLocalSaveConflictNotice();
                        return false;
                    }

                    // ロック取得後に最新データを読む
                    const slots =
                        getCharacterSaveSlots();

                    const previous =
                        slots[slotNumber - 1];

                    const now =
                        new Date().toISOString();

                    slots[slotNumber - 1] = {
                        version: SAVE_DATA_VERSION,

                        name:
                            saveName ??
                            previous?.name ??
                            getDefaultCharacterSaveName(),

                        createdAt:
                            previous?.createdAt ?? now,

                        savedAt: now,

                        data: characterData
                    };

                    // 既存の同期保存関数を使用
                    return writeCharacterSaveSlots(
                        slots
                    );
                }
            );

        if(!success)
        {
            return false;
        }

        // 保存成功後のみ紐づけ変更
        currentSaveSlot = slotNumber;

        updateCurrentSaveSlotDisplay();

        return true;
    }
    catch(error)
    {
        console.error(
            "Web Locksを使用した保存に失敗:",
            error
        );

        alert(
            "保存処理に失敗しました。"
        );

        return false;
    }
    }
    finally
    {
        characterSlotSaveState.busy = false;
    }
}
// =======================================
// 現在の保存スロット表示を更新
// =======================================

function updateCurrentSaveSlotDisplay()
{
    // 保存スロット番号を表示
    const label =
        document.getElementById(
            "currentSaveSlotLabel"
        );

    if(label)
    {
        label.textContent =
            currentSaveSlot === null
                ? "保存スロット：なし"
                : `保存スロット：${currentSaveSlot}`;
    }

    // 保存値との比較をまとめて更新
    requestCharacterBasicOutputUpdate();
}
// =======================================
// キャラクター選択値を保存用に統一
// =======================================

function normalizeCharacterSelectionsForSave(data)
{
    const form = data.formValues ?? {};

    // ===================================
    // NPC
    // ===================================

    data.npc =
        form.npcSelect ?? "";

    // ===================================
    // NPC進行度
    // ===================================

    data.npcPeriod =
        form.npcPeriodSelect ?? "";

    // ===================================
    // 前職・現職
    // ===================================

    data.previousJob =
        form.previousJobSelect ?? "";

    data.currentJob =
        form.currentJobSelect ?? "";

    // ===================================
    // 魔造素材
    // ===================================

    data.material =
        form.materialSelect ?? "";

    // ===================================
    // 個性
    // ===================================

    data.personality1 =
        form.personality1Select ?? "";

    data.personality2 =
        form.personality2Select ?? "";

    // ===================================
    // 種族
    // ===================================

    if(data.npc === "ユーザーメイク")
    {
        // ユーザーメイクでは選択欄のIDを使用
        data.race =
            form.raceSelect ?? "";
    }
    else
    {
        // NPCでは内部の種族IDを維持
        data.race =
            state.race;
    }

    return data;
}
// =======================================
// 新規キャラクター用の初期データ
// =======================================
function createNewCharacterData()
{
    return {
        npc: "ユーザーメイク",
        npcPeriod: "",
        race: "",
        previousJob: "",
        currentJob: "",
        material: "",
        personality1: "",
        personality2: "",

        level: 1,
        maxLevel: 1,

        attackActionRate: 100,
        priestMagicRate: 75,
        mageMagicRate: 75,
        dragonBreathRate: 50,

        strength: 0,
        intelligence: 0,
        spirit: 0,
        vitality: 0,
        agility: 0,
        luck: 0,

        golemMods: [],

        equipment: Array.from(
            { length: 60 },
            () => createEmptyEquipment()
        ),

        materialEquipment: {
            materialId: null,
            superRareId: null,
            title: "(無称号)",
            gemId: null
        },

        partySettings: {
            partySize: 6,
            position: null,
            sage: "none",
            leon: false,
            lilina: false,
            georg: false,
            happyRabbitCount: 0,
            elfCount: 0,
            sameGenderCount: 0,
            oppositeGenderCount: 0,
            manualLeon: false,
            manualLilina: false,
            manualGeorg: false
        },

        formValues: {
            npcSelect: "ユーザーメイク",
            npcPeriodSelect: "",
            raceSelect: "",
            previousJobSelect: "",
            currentJobSelect: "",
            materialSelect: "",
            personality1Select: "",
            personality2Select: "",
            levelInput: "1",
            strengthSelect: "0",
            intelligenceSelect: "0",
            spiritSelect: "0",
            vitalitySelect: "0",
            agilitySelect: "0",
            luckSelect: "0"
        }
    };
}

// =======================================
// キャラクター保存データの取得
// =======================================
function getCharacterSaveData()
{
    // ===================================
    // 保存対象の入力情報だけを取得
    // ===================================

    const data =
        pickCharacterSaveFields(state);

    // ===================================
    // HTML上の選択値も保存
    // ===================================

    const formIds = [
        "npcSelect",
        "npcPeriodSelect",
        "raceSelect",
        "previousJobSelect",
        "currentJobSelect",
        "materialSelect",
        "personality1Select",
        "personality2Select",
        "levelInput",
        "strengthSelect",
        "intelligenceSelect",
        "spiritSelect",
        "vitalitySelect",
        "agilitySelect",
        "luckSelect"
    ];

    data.formValues = {};

    formIds.forEach(id =>
    {
        const element =
            document.getElementById(id);

        if(element)
        {
            data.formValues[id] =
                element.value;
        }
    });

    // ===================================
    // 選択項目と保存データの整合性を統一
    // ===================================

    normalizeCharacterSelectionsForSave(data);

    return data;
}
// =======================================
// キャラクター保存データを復元
// =======================================

function applyCharacterSaveData(data)
{
    if(
        !data ||
        typeof data !== "object" ||
        !Array.isArray(data.equipment)
    )
    {
        throw new Error(
            "保存データの形式が正しくありません"
        );
    }

    const form = data.formValues ?? {};

    // ===================================
    // 選択欄の値を設定する共通関数
    // ===================================

    function restoreSelect(id, ...candidates)
    {
        const select =
            document.getElementById(id);

        if(!select)
        {
            return;
        }

        for(const candidate of candidates)
        {
            if(
                candidate === null ||
                candidate === undefined
            )
            {
                continue;
            }

            const value = String(candidate);

            const option =
                Array.from(select.options).find(
                    option =>
                        option.value === value ||
                        option.textContent.trim() === value
                );

            if(option)
            {
                select.value = option.value;
                return;
            }
        }
    }

    // ===================================
    // 古い保存データ用の補助
    // ===================================

    function getSavedFixedEquipment(
        type,
        group = null
    )
    {
        return (
            data.fixedEquipment ?? []
        ).find(item =>
            item.type === type &&
            (
                group === null ||
                item.group === group
            )
        );
    }

    // ===================================
    // ① NPC
    // ===================================

    restoreSelect(
        "npcSelect",
        form.npcSelect,
        data.npc,
        "ユーザーメイク"
    );

    state.npc =
        document.getElementById(
            "npcSelect"
        ).value;

    // NPCに応じた進行度候補を生成
    updateNpcPeriods(state.npc);

    restoreSelect(
        "npcPeriodSelect",
        form.npcPeriodSelect,
        data.npcPeriod
    );

    state.npcPeriod =
        document.getElementById(
            "npcPeriodSelect"
        ).value;

    // ===================================
    // ② 種族
    // ===================================

    updateRace(state.npc);

    const savedRace =
        getSavedFixedEquipment("race");

    restoreSelect(
        "raceSelect",
        form.raceSelect,
        data.race,
        savedRace?.id,
        savedRace?.name
    );

    if(state.npc === "ユーザーメイク")
    {
        state.race =
            document.getElementById(
                "raceSelect"
            ).value;
    }

    // ===================================
    // ③ 前職
    // ===================================

    updatePreviousJob(state.npc);

    const savedPreviousJob =
        getSavedFixedEquipment(
            "previousJob"
        );

    restoreSelect(
        "previousJobSelect",
        form.previousJobSelect,
        savedPreviousJob?.id,
        savedPreviousJob?.name,
        data.previousJob
    );

    // ===================================
    // ④ 現職
    // ===================================

    updateCurrentJob();

    const savedCurrentJob =
        getSavedFixedEquipment(
            "currentJob"
        );

    restoreSelect(
        "currentJobSelect",
        form.currentJobSelect,
        savedCurrentJob?.id,
        savedCurrentJob?.name,
        data.currentJob
    );

    // ===================================
    // ⑤ 魔造素材・個性
    // ===================================

    updateMaterial(state.npc);
    updatePersonality1(state.npc);
    updatePersonality2(state.npc);

    const savedMaterial =
        getSavedFixedEquipment(
            "item",
            "material"
        );

    const savedPersonality1 =
        getSavedFixedEquipment(
            "item",
            "personality1"
        );

    const savedPersonality2 =
        getSavedFixedEquipment(
            "item",
            "personality2"
        );

    restoreSelect(
        "materialSelect",
        form.materialSelect,
        savedMaterial?.id,
        data.material
    );

    restoreSelect(
        "personality1Select",
        form.personality1Select,
        savedPersonality1?.id,
        data.personality1
    );

    restoreSelect(
        "personality2Select",
        form.personality2Select,
        savedPersonality2?.id,
        data.personality2
    );

// 魔造素材IDは選択欄の値に統一
state.material =
    document.getElementById(
        "materialSelect"
    ).value || "";
    // ===================================
    // ⑥ レベル
    // ===================================

    updateLevelLimit();

    const savedLevel =
        Number(
            form.levelInput ?? data.level
        );

    if(Number.isFinite(savedLevel))
    {
        state.level = Math.max(
            1,
            Math.min(
                state.maxLevel,
                Math.floor(savedLevel)
            )
        );
    }

    document.getElementById(
        "levelInput"
    ).value = state.level;

    levelChanged();

    // ===================================
    // ⑦ 基本能力値
    // ===================================

    updateStats();

    const statSettings = [
        ["strengthSelect", "strength"],
        ["intelligenceSelect", "intelligence"],
        ["spiritSelect", "spirit"],
        ["vitalitySelect", "vitality"],
        ["agilitySelect", "agility"],
        ["luckSelect", "luck"]
    ];

    statSettings.forEach(
        ([selectId, stateKey]) =>
        {
            restoreSelect(
                selectId,
                form[selectId],
                data[stateKey]
            );
        }
    );

    statChanged();

    // ===================================
    // ⑧ ゴーレム改造
    // ===================================

    state.golemMods =
        Array.isArray(data.golemMods)
            ? [...data.golemMods]
            : [];

    state.collapsedGolemGroups = {
        ...(data.collapsedGolemGroups ?? {})
    };

    // ===================================
    // ⑨ 魔造素材の追加設定
    // ===================================

    state.materialEquipment = {
        materialId: null,
        superRareId: null,
        title: "(無称号)",
        gemId: null,
        ...(data.materialEquipment ?? {})
    };

    // ===================================
    // ⑩ 通常装備60枠
    // ===================================

    state.equipment = Array.from(
        { length: 60 },
        (_, index) => ({
            ...createEmptyEquipment(),
            ...(data.equipment[index] ?? {})
        })
    );

    state.selectedEquipmentIndex = null;

    // ===================================
    // ⑪ 行動率設定
    // ===================================

    const actionRates = [
        "attackActionRate",
        "priestMagicRate",
        "mageMagicRate",
        "dragonBreathRate"
    ];

    actionRates.forEach(key =>
    {
        const value = Number(data[key]);

        if(Number.isFinite(value))
        {
            state[key] = value;
        }

        const slider =
            document.getElementById(
                `${key}Slider`
            );

        const input =
            document.getElementById(
                `${key}Input`
            );

        if(slider)
        {
            slider.value = state[key];
        }

        if(input)
        {
            input.value = state[key];
        }
    });

    // ===================================
    // ⑫ パーティ設定
    // ===================================

    // オブジェクト自体は置き換えない
    Object.assign(
        state.partySettings,
        data.partySettings ?? {}
    );

    const party =
        state.partySettings;

    const partySizeSelect =
        document.getElementById(
            "partySizeSelect"
        );

    if(partySizeSelect)
    {
        partySizeSelect.value =
            String(party.partySize);
    }

    const sageSelect =
        document.getElementById(
            "partySageSelect"
        );

    if(sageSelect)
    {
        sageSelect.value = party.sage;
    }

    // ===================================
    // ⑬ 固有装備・ゴーレム改造を更新
    // ===================================

    updateGolemArea();

    updateFixedEquipment();

    // ===================================
    // ⑭ 通常装備と各種計算を更新
    // ===================================

    updateNormalEquipmentArea();

    // ===================================
    // ⑮ パーティ設定の表示を更新
    // ===================================

    updatePartySettingsUI();
// =======================================
// キャラメイク選択欄の表示を更新
// =======================================

const previewSelectIds = [
    "npcSelect",
    "npcPeriodSelect",
    "raceSelect",
    "previousJobSelect",
    "currentJobSelect",
    "materialSelect",
    "personality1Select",
    "personality2Select"
];

previewSelectIds.forEach(id =>
{
    const select =
        document.getElementById(id);

    if(select)
    {
        select.dispatchEvent(
            new Event("character-restored")
        );
    }
}
                        );
    console.log(
        "キャラクターデータの復元完了"
    );
}
// =======================================
// 編集中データの自動保存
// =======================================

// 自動保存が開始されているか
let characterAutoSaveInitialized = false;

// 自動保存してよい状態か
let characterAutoSaveReady = false;

// 前回保存した内容
let lastCharacterDraftSnapshot = null;
// =======================================
// 編集中データを自動保存
// =======================================

function saveCharacterDraft()
{
    if(!characterAutoSaveReady)
    {
        return false;
    }
// ===================================
// 別タブで保存データが変更されていたら停止
// ===================================

if(!canWriteLocalSave(false))
{
    return;
}
    try
    {
        // 現在のキャラクターデータ
        const characterData =
            getCharacterSaveData();

        // スロットとの紐づきも記録
        const snapshot = JSON.stringify({
            currentSaveSlot,
            data: characterData
        });

        // 前回と変化がなければ保存しない
        if(snapshot === lastCharacterDraftSnapshot)
        {
            return true;
        }

        // 自動保存専用データ
        const draft = {
            version: SAVE_DATA_VERSION,

            savedAt:
                new Date().toISOString(),

            currentSaveSlot,

            data: characterData
        };

// ===================================
// 共通保存関数を使って書き込む
// ===================================

const success =
    writeSaveStorage(
        SAVE_STORAGE_KEYS.draft,
        draft
    );

if(!success)
{
    return false;
}

// 保存成功後だけスナップショットを更新
lastCharacterDraftSnapshot =
    snapshot;

return true;
    }
    catch(error)
    {
        console.error(
            "編集中データの自動保存に失敗:",
            error
        );

        return false;
    }
}
// =======================================
// Web Locks対応の定期自動保存
// =======================================

let characterDraftLockSaveBusy = false;

async function saveCharacterDraftWithLock()
{
    // 自動保存が許可されていない場合
    if(!characterAutoSaveReady)
    {
        return false;
    }

    // 保存処理の重複を防止
    if(characterDraftLockSaveBusy)
    {
        return false;
    }

    // 競合状態なら保存しない
    if(!canWriteLocalSave(false))
    {
        return false;
    }

    // Web Locks非対応なら保存しない
    if(!isLocalSaveWebLocksAvailable())
    {
        console.warn(
            "[自動保存]",
            "Web Locksが利用できません。"
        );

        return false;
    }

    characterDraftLockSaveBusy = true;

    try
    {
        return await navigator.locks.request(
            LOCAL_SAVE_LOCK_NAME,
            { mode: "exclusive" },
            () =>
            {
                // ロック取得後に状態を再確認
                if(!characterAutoSaveReady)
                {
                    return false;
                }

                if(!canWriteLocalSave(false))
                {
                    return false;
                }

                if(
                    !checkLocalSaveRevisionBeforeWrite(
                        SAVE_STORAGE_KEYS.draft
                    )
                )
                {
                    return false;
                }

                // 既存の同期保存処理を実行
                return saveCharacterDraft();
            }
        );
    }
    catch(error)
    {
        console.error(
            "[自動保存]",
            "Web Locksを使用した保存に失敗:",
            error
        );

        return false;
    }
    finally
    {
        characterDraftLockSaveBusy = false;
    }
}
// =======================================
// 編集中データを復元
// =======================================

function restoreCharacterDraft()
{
    const draft =
        readSaveStorage(
            SAVE_STORAGE_KEYS.draft,
            null
        );

    // 自動保存データがない場合
    if(!draft)
    {
        return true;
    }

    // ===================================
    // 保存データの形式を確認
    // ===================================

    if(
        draft.version !== SAVE_DATA_VERSION ||
        !draft.data ||
        typeof draft.data !== "object" ||
        !Array.isArray(draft.data.equipment)
    )
    {
        console.error(
            "自動保存データの形式が正しくありません",
            draft
        );

        return false;
    }

    try
    {
        // ===================================
        // キャラクターを復元
        // ===================================

        applyCharacterSaveData(
            draft.data
        );

        // ===================================
        // 保存スロットの紐づきを復元
        // ===================================

        const slotNumber =
            draft.currentSaveSlot;

        if(
            Number.isInteger(slotNumber) &&
            slotNumber >= 1 &&
            slotNumber <= SAVE_SLOT_COUNT
        )
        {
            const slots =
                getCharacterSaveSlots();

            currentSaveSlot =
                slots[slotNumber - 1]
                    ? slotNumber
                    : null;
        }
        else
        {
            currentSaveSlot = null;
        }

        updateCurrentSaveSlotDisplay();

        console.log(
            "編集中データを復元しました"
        );

        return true;
    }
    catch(error)
    {
        console.error(
            "編集中データの復元に失敗:",
            error
        );

        return false;
    }
}
// =======================================
// 起動時のローカル保存データ検証
// =======================================

function validateLocalSaveStorageOnStartup()
{
// ===================================
// 未完了の保存処理を検出
// ===================================

try
{
    if(hasPendingSaveRecovery())
    {
        console.error(
            "[保存データ]",
            "未完了の保存処理を検出しました。"
        );

        return false;
    }
}
catch(error)
{
    console.error(
        "[保存データ]",
        "復旧情報の確認に失敗しました。",
        error
    );

    return false;
}
    
    const keys = [
        SAVE_STORAGE_KEYS.slots,
        SAVE_STORAGE_KEYS.draft
    ];

    for(const key of keys)
    {
        let text;

        try
        {
            text = localStorage.getItem(key);

            // 保存データが存在しない場合は正常
            if(text === null)
            {
                continue;
            }

            const data = JSON.parse(text);

            if(key === SAVE_STORAGE_KEYS.slots)
            {
                if(
                    !Array.isArray(data) ||
                    data.length !== SAVE_SLOT_COUNT
                )
                {
                    throw new Error(
                        "スロット保存形式が不正です"
                    );
                }
            }

            if(key === SAVE_STORAGE_KEYS.draft)
            {
                if(
                    !data ||
                    typeof data !== "object" ||
                    data.version !== SAVE_DATA_VERSION ||
                    !data.data ||
                    !Array.isArray(data.data.equipment) ||
                    data.data.equipment.length !== 60
                )
                {
                    throw new Error(
                        "編集中データの形式が不正です"
                    );
                }
            }
        }
        catch(error)
        {
            console.error(
                "[保存データ検証]",
                key,
                error
            );

            return false;
        }
    }

// ===================================
// スロットと編集中データの紐づきを検証
// ===================================

try
{
    const slotsText =
        localStorage.getItem(
            SAVE_STORAGE_KEYS.slots
        );

    const draftText =
        localStorage.getItem(
            SAVE_STORAGE_KEYS.draft
        );

    // どちらかが存在しなければ対象外
    if(
        slotsText !== null &&
        draftText !== null
    )
    {
        const slots =
            JSON.parse(slotsText);

        const draft =
            JSON.parse(draftText);

        const slotNumber =
            draft.currentSaveSlot;

        // 紐づきがある場合だけ確認
        if(slotNumber !== null)
        {
            if(
                !Number.isInteger(slotNumber) ||
                slotNumber < 1 ||
                slotNumber > SAVE_SLOT_COUNT ||
                slots[slotNumber - 1] === null
            )
            {
                throw new Error(
                    "編集中データの保存スロット情報が不正です"
                );
            }
        }
    }
}
catch(error)
{
    console.error(
        "[保存データ整合性]",
        error
    );

    return false;
}
    return true;
}
// =======================================
// 自動保存システムの初期化
// =======================================

function initializeCharacterDraftPersistence()
{
// ===================================
// 保存復旧が未完了なら自動保存を開始しない
// ===================================

if(isSaveRecoveryStopped())
{
    characterAutoSaveReady = false;

    console.warn(
        "[自動保存]",
        "保存復旧が未完了のため初期化を中止しました。"
    );

    return;
}
    // 二重初期化を防止
    if(characterAutoSaveInitialized)
    {
        return;
    }

    characterAutoSaveInitialized = true;

// ===================================
// 保存データ破損時は自動保存を開始しない
// ===================================

if(!validateLocalSaveStorageOnStartup())
{
    characterAutoSaveReady = false;

    console.error(
        "[自動保存]",
        "保存データの異常を検出したため、自動保存を停止しました。"
    );

    alert(
        "⚠ 保存データに異常が見つかりました。\n" +
        "データ保護のため、自動保存を開始しません。\n" +
        "JSONバックアップまたはクラウド保存を確認してください。"
    );
// ===================================
// 復旧情報がある場合は復旧画面を表示
// ===================================

if(hasPendingSaveRecovery())
{
    showSaveRecoveryDialog();
}
    return;
}
    
    // ===================================
    // 起動時に前回のデータを復元
    // ===================================

    const restored =
        restoreCharacterDraft();

    if(!restored)
    {
        console.warn(
            "自動復元に失敗したため、自動保存を開始しません。"
        );

        return;
    }

    // 復元が完了したので自動保存を許可
    characterAutoSaveReady = true;

// ===================================
// 定期自動保存はWeb Locksを使用
// ===================================

setInterval(
    saveCharacterDraftWithLock,
    2000
);
// ===================================
// ページが非表示になったとき
// Web Locks対応
// ===================================

document.addEventListener(
    "visibilitychange",
    () =>
    {
        if(document.visibilityState !== "hidden")
        {
            return;
        }

        // 競合中は保存しない
        if(!canWriteLocalSave(false))
        {
            return;
        }

        // ロック付き自動保存を実行
        void saveCharacterDraftWithLock();
    }
);


    console.log(
        "キャラクター自動保存を開始しました"
    );
}
// =======================================
// セーブ・ロード画面を閉じる
// =======================================

function closeCharacterSaveModal()
{
    const modal =
        document.getElementById(
            "characterSaveModal"
        );

    if(modal)
    {
        modal.hidden = true;
    }
}


// =======================================
// セーブ・ロード画面を開く
// =======================================

function openCharacterSaveModal(mode)
{
    const modal =
        document.getElementById(
            "characterSaveModal"
        );

    const title =
        document.getElementById(
            "characterSaveModalTitle"
        );

    const list =
        document.getElementById(
            "characterSaveSlotList"
        );

    if(!modal || !title || !list)
    {
    console.error(
        "セーブ画面のHTML要素が見つかりません",
        {
            modal,
            title,
            list
        }
    );
        return;
    }
// 保存画面をbody直下に配置
if(modal.parentElement !== document.body)
{
    document.body.appendChild(modal);
}
// ===================================
// セーブ・ロード・整理の表示モード
// ===================================

modal.dataset.mode = mode;
// ===================================
// 保存データ整理モード
// ===================================

if(mode === "manage")
{
title.textContent =
    "☷ 保存データの整理";
    list.classList.remove(
        "is-name-editor"
    );

    list.classList.add(
        "is-manage"
    );

    modal.hidden = false;

    renderCharacterSaveManager();

    return;
}

// 通常の保存・ロードモード
list.classList.remove(
    "is-manage"
);
title.textContent =
    mode === "load"
        ? "📂 ロード"
        : "💾 セーブ";

list.replaceChildren();

list.classList.remove(
    "is-name-editor"
);
    const slots =
        getCharacterSaveSlots();

    for(
        let slotNumber = 1;
        slotNumber <= SAVE_SLOT_COUNT;
        slotNumber++
    )
    {
        const saved =
            slots[slotNumber - 1];

        // ロード時は空きスロットを選べない
        const button =
            document.createElement("button");

        button.type = "button";

        button.className =
            "character-save-slot";

        if(!saved)
        {
            button.classList.add("empty");
        }

        if(currentSaveSlot === slotNumber)
        {
            button.classList.add("current");
        }

        const number =
            document.createElement("span");

        number.className =
            "character-save-slot-number";

        number.textContent =
            `スロット ${slotNumber}`;

        const info =
            document.createElement("span");

        info.className =
            "character-save-slot-info";

        const name =
            document.createElement("span");

name.textContent = saved
    ? (
        saved.name ??
        "保存済み"
    )
    : "空きスロット";
        
        info.appendChild(name);

        if(saved?.savedAt)
        {
            const date =
                document.createElement("span");

            date.className =
                "character-save-slot-date";

            const savedDate =
                new Date(saved.savedAt);

            date.textContent =
                Number.isNaN(savedDate.getTime())
                    ? "保存日時不明"
                    : savedDate.toLocaleString("ja-JP");

            info.appendChild(date);
        }

        button.append(
            number,
            info
        );

        // ===================================
        // スロット選択
        // ===================================

        button.addEventListener(
            "click",
            () =>
            {
                handleCharacterSaveSlotClick(
                    mode,
                    slotNumber,
                    saved
                );
            }
        );

        // 空きスロットはロード不可
        if(mode === "load" && !saved)
        {
            button.disabled = true;
        }

        list.appendChild(button);
    }

    modal.hidden = false;

    list.scrollTop = 0;
}
// =======================================
// 保存データ整理画面
// =======================================

function renderCharacterSaveManager(
    scrollTop = 0
)
{
const renderStart = performance.now();
    const list =
        document.getElementById(
            "characterSaveSlotList"
        );

    if(!list)
    {
        return;
    }

    list.replaceChildren();

    const slots =
        getCharacterSaveSlots();

    slots.forEach((saved, index) =>
    {
        const slotNumber = index + 1;

        const row =
            document.createElement("div");

        row.className =
            "character-manage-row";

        row.dataset.originalIndex =
            String(index);

        if(!saved)
        {
            row.classList.add("empty");
        }

        if(currentSaveSlot === slotNumber)
        {
            row.classList.add("current");
        }

        // ===================================
        // ドラッグ用ハンドル
        // ===================================

        const handle =
            document.createElement("button");

        handle.type = "button";
        handle.className =
            "character-manage-handle";

        handle.textContent = "☰";

        handle.setAttribute(
            "aria-label",
            `スロット${slotNumber}を移動`
        );

        // ===================================
        // スロット情報
        // ===================================

        const info =
            document.createElement("div");

        info.className =
            "character-manage-info";

        const number =
            document.createElement("strong");

        number.textContent =
            `スロット ${slotNumber}`;

        const name =
            document.createElement("span");

        name.textContent =
            saved
                ? saved.name ?? "保存済み"
                : "空きスロット";

        info.append(
            number,
            name
        );

        // ===================================
        // 操作ボタン
        // ===================================

        const actions =
            document.createElement("div");

        actions.className =
            "character-manage-actions";

        if(saved)
        {
            const renameButton =
                document.createElement("button");

            renameButton.type = "button";
            renameButton.textContent =
                "名前変更";

            renameButton.addEventListener(
                "click",
                () =>
                {
                    editCharacterSaveName(
                        slotNumber
                    );
                }
            );

            const deleteButton =
                document.createElement("button");

            deleteButton.type = "button";
            deleteButton.textContent =
                "削除";

            deleteButton.className =
                "character-manage-delete";

            deleteButton.addEventListener(
                "click",
                () =>
                {
                    deleteCharacterSaveSlot(
                        slotNumber
                    );
                }
            );

            actions.append(
                renameButton,
                deleteButton
            );
        }

        row.append(
            handle,
            info,
            actions
        );

        list.appendChild(row);

            initializeCharacterSaveDrag(
                handle,
                row,
                list
            );
    });

    list.scrollTop = scrollTop;
recordPerformanceTime(
    "保存整理：一覧再描画",
    performance.now() - renderStart
);
}
// =======================================
// 保存名の入力画面
// =======================================

function openCharacterSaveNameEditor(
    slotNumber
)
{
    const title =
        document.getElementById(
            "characterSaveModalTitle"
        );

    const list =
        document.getElementById(
            "characterSaveSlotList"
        );

    if(!title || !list)
    {
        return;
    }

    // 一覧へ戻る際のスクロール位置
    const previousScrollTop =
        list.scrollTop;

    title.textContent =
        `スロット${slotNumber}に保存`;

    list.replaceChildren();
list.classList.add(
    "is-name-editor"
);
    // ===================================
    // 入力欄
    // ===================================

    const input =
        document.createElement("input");

    input.type = "text";

    input.className =
        "character-save-name-input";

    input.maxLength = 100;

    input.value =
        getDefaultCharacterSaveName();

    input.setAttribute(
        "aria-label",
        "保存名"
    );

    // ===================================
    // 説明
    // ===================================

const label =
    document.createElement("div");

label.textContent =
    "保存名（自由に変更できます）";

label.className =
    "character-save-name-label";

    // ===================================
    // 操作ボタン
    // ===================================

    const actions =
        document.createElement("div");

    actions.className =
        "character-save-name-actions";

    const cancelButton =
        document.createElement("button");

    cancelButton.type = "button";
    cancelButton.textContent = "戻る";

    const saveButton =
        document.createElement("button");

    saveButton.type = "button";
    saveButton.textContent = "保存";

    saveButton.className =
        "character-save-name-confirm";

    // ===================================
    // 保存実行
    // ===================================

async function executeSave()
{
        const name =
    input.value.trim().slice(0, 100);

        if(!name)
        {
            alert(
                "保存名を入力してください。"
            );

            input.focus();
            return;
        }

// 保存中はボタンを無効化
saveButton.disabled = true;

const originalText = saveButton.textContent;

saveButton.textContent = "保存中...";

let success = false;

try
{
    success =
        await saveCharacterToSlot(
            slotNumber,
            name
        );
}
finally
{
    saveButton.disabled = false;

    saveButton.textContent = originalText;
}

if(!success)
{
    return;
}


        closeCharacterSaveModal();

        alert(
            `スロット${slotNumber}に「${name}」を保存しました。`
        );
}

    saveButton.addEventListener(
        "click",
        executeSave
    );

    // Enterでも保存
    input.addEventListener(
        "keydown",
        event =>
        {
            if(event.key === "Enter")
            {
                event.preventDefault();
                executeSave();
            }
        }
    );

    // ===================================
    // 戻る
    // ===================================

    cancelButton.addEventListener(
        "click",
        () =>
        {
            openCharacterSaveModal("save");

            document.getElementById(
                "characterSaveSlotList"
            ).scrollTop = previousScrollTop;
        }
    );

    actions.append(
        cancelButton,
        saveButton
    );

list.append(
    label,
    input,
    actions
);

    // ===================================
    // 自動フォーカス・全文選択
    // ===================================

    input.focus();
    input.select();
}
// =======================================
// 保存名の変更
// =======================================

function editCharacterSaveName(slotNumber)
{
    const slots =
        getCharacterSaveSlots();

    const saved =
        slots[slotNumber - 1];

    if(!saved)
    {
        return;
    }

    const list =
        document.getElementById(
            "characterSaveSlotList"
        );

    if(!list)
    {
        return;
    }

    const previousScrollTop =
        list.scrollTop;

    const row =
        list.children[slotNumber - 1];

    if(!row)
    {
        return;
    }

    const info =
        row.querySelector(
            ".character-manage-info"
        );

    const actions =
        row.querySelector(
            ".character-manage-actions"
        );

    if(!info || !actions)
    {
        return;
    }

    const input =
        document.createElement("input");

    input.type = "text";
    input.maxLength = 100;
    input.value =
        saved.name ?? "保存済み";

    input.className =
        "character-manage-name-input";

    const saveButton =
        document.createElement("button");

    saveButton.type = "button";
    saveButton.textContent = "決定";

    const cancelButton =
        document.createElement("button");

    cancelButton.type = "button";
    cancelButton.textContent = "取消";

    info.replaceChildren(input);

    actions.replaceChildren(
        saveButton,
        cancelButton
    );

    function finish()
    {
        renderCharacterSaveManager(
            previousScrollTop
        );
    }

async function saveName()
{
    if(characterSlotSaveState.busy)
    {
        return;
    }

    const name =
        input.value.trim();

    if(!name)
    {
        alert(
            "保存名を入力してください。"
        );

        input.focus();
        return;
    }

    if(name.length > 100)
    {
        alert(
            "保存名は100文字以内にしてください。"
        );

        return;
    }

    characterSlotSaveState.busy = true;

    saveButton.disabled = true;

    try
    {
        const success =
            await updateCharacterSaveSlotsWithLock(
                slots =>
                {
                    if(!slots[slotNumber - 1])
                    {
                        alert(
                            "保存データが見つかりません。"
                        );

                        return false;
                    }

                    slots[slotNumber - 1].name =
                        name;

                    return true;
                }
            );

        if(success)
        {
            finish();
        }
    }
    finally
    {
        characterSlotSaveState.busy = false;

        saveButton.disabled = false;
    }
}

    saveButton.addEventListener(
        "click",
        saveName
    );

    cancelButton.addEventListener(
        "click",
        finish
    );

    input.addEventListener(
        "keydown",
        event =>
        {
            if(event.key === "Enter")
            {
                saveName();
            }

            if(event.key === "Escape")
            {
                finish();
            }
        }
    );

    input.focus();
    input.select();
}
// =======================================
// 保存データの削除
// Web Locks対応
// =======================================

async function deleteCharacterSaveSlot(
    slotNumber
)
{
    if(characterSlotSaveState.busy)
    {
        return;
    }

    const slots =
        getCharacterSaveSlots();

    const saved =
        slots[slotNumber - 1];

    if(!saved)
    {
        return;
    }

    const name =
        saved.name ?? "保存済み";

    const ok = confirm(
        `スロット${slotNumber}「${name}」を削除しますか？\n` +
        "この操作は元に戻せません。"
    );

    if(!ok)
    {
        return;
    }

    characterSlotSaveState.busy = true;

    const list =
        document.getElementById(
            "characterSaveSlotList"
        );

    const scrollTop =
        list?.scrollTop ?? 0;

    try
    {
        const success =
            await updateCharacterSaveSlotsWithLock(
                latest =>
                {
                    if(!latest[slotNumber - 1])
                    {
                        alert(
                            "削除対象の保存データが見つかりません。"
                        );

                        return false;
                    }

                    latest[slotNumber - 1] = null;

                    return true;
                }
            );

        if(!success)
        {
            return;
        }

        // 紐づいているスロットを削除した場合
        if(currentSaveSlot === slotNumber)
        {
            currentSaveSlot = null;

            updateCurrentSaveSlotDisplay();
        }

        renderCharacterSaveManager(
            scrollTop
        );
    }
    finally
    {
        characterSlotSaveState.busy = false;
    }
}
// =======================================
// 保存スロットのドラッグ移動
// =======================================

function initializeCharacterSaveDrag(
    handle,
    row,
    list
)
{
    handle.addEventListener(
        "pointerdown",
        event =>
        {
// 保存処理中はドラッグ禁止
if(characterSlotSaveState.busy)
{
    event.preventDefault();
    return;
}            
// ===================================
// 別タブで保存変更があれば並べ替え禁止
// ===================================

if(!canWriteLocalSave())
{
    event.preventDefault();
    return;
}
            // 左クリック・単一ポインターのみ
            if(
                !event.isPrimary ||
                (
                    event.pointerType === "mouse" &&
                    event.button !== 0
                )
            )
            {
                return;
            }

            event.preventDefault();

            const pointerId = event.pointerId;

            const rows = Array.from(
                list.querySelectorAll(
                    ".character-manage-row"
                )
            );

            const from = rows.indexOf(row);

            if(from < 0)
            {
                return;
            }

            // ドラッグ開始時の座標
            const startY = event.clientY;
            const startScrollTop = list.scrollTop;

            let pointerY = startY;
            let to = from;
            let active = true;
            let frameId = null;
// 自動スクロールの加速管理
let scrollStartTime = null;
let scrollDirection = 0;
let lastScrollFrameTime = null;

            const listRect =
                list.getBoundingClientRect();

            // ===================================
            // 各行の初期位置を記録
            // ===================================

            const positions = rows.map(r =>
            {
                const rect =
                    r.getBoundingClientRect();

                return {
                    top:
                        rect.top -
                        listRect.top +
                        list.scrollTop,

                    height: rect.height,

                    center:
                        rect.top -
                        listRect.top +
                        list.scrollTop +
                        rect.height / 2
                };
            });

            const gap = 6;

            const moveDistance =
                positions[from].height + gap;

            row.classList.add("dragging");

            handle.setPointerCapture(pointerId);

            // ===================================
            // 表示更新
            // ===================================

            function updateVisual()
            {
                if(!active)
                {
                    return;
                }

                const rect =
                    list.getBoundingClientRect();

                // 現在のポインター位置を
                // スクロール領域内の座標に変換
                const localY =
                    pointerY -
                    rect.top +
                    list.scrollTop;

                // ===================================
                // 移動先を計算
                // ===================================

                let targetIndex = 0;

                for(
                    let i = 0;
                    i < positions.length;
                    i++
                )
                {
                    if(i === from)
                    {
                        continue;
                    }

                    if(
                        localY >
                        positions[i].center
                    )
                    {
                        targetIndex++;
                    }
                }

                to = Math.max(
                    0,
                    Math.min(
                        rows.length - 1,
                        targetIndex
                    )
                );

                // ===================================
                // 他の行をスライド
                // ===================================

                rows.forEach((r, index) =>
                {
                    if(index === from)
                    {
                        return;
                    }

                    let offset = 0;

                    if(
                        from < to &&
                        index > from &&
                        index <= to
                    )
                    {
                        offset = -moveDistance;
                    }

                    if(
                        from > to &&
                        index >= to &&
                        index < from
                    )
                    {
                        offset = moveDistance;
                    }

                    r.style.transform =
                        offset
                            ? `translateY(${offset}px)`
                            : "";
                });

// ===================================
// ドラッグ中の移動量を計算
// ===================================

const rawDelta =
    pointerY -
    startY +
    (
        list.scrollTop -
        startScrollTop
    );

// ===================================
// 移動できる上限・下限
// ===================================

// 先頭の行より上には移動できない
const minDelta =
    positions[0].top -
    positions[from].top;

// 最後の行より下には移動できない
const lastIndex =
    positions.length - 1;

const maxDelta =
    (
        positions[lastIndex].top +
        positions[lastIndex].height
    ) -
    (
        positions[from].top +
        positions[from].height
    );

// ===================================
// 移動量を範囲内に制限
// ===================================

const delta = Math.max(
    minDelta,
    Math.min(
        maxDelta,
        rawDelta
    )
);

row.style.transform =
    `translateY(${delta}px)`;
            }
// =======================================
// 加速式自動スクロール
// =======================================

function autoScroll(timestamp)
{
    if(!active)
    {
        return;
    }

    const rect =
        list.getBoundingClientRect();

    // 上下端から何px以内でスクロールするか
    const edge = Math.min(
        90,
        rect.height / 3
    );

    let direction = 0;
    let proximity = 0;

    // ===================================
    // 上端
    // ===================================

    if(pointerY < rect.top + edge)
    {
        direction = -1;

        proximity =
            (rect.top + edge - pointerY) / edge;
    }

    // ===================================
    // 下端
    // ===================================

    else if(pointerY > rect.bottom - edge)
    {
        direction = 1;

        proximity =
            (pointerY - (rect.bottom - edge)) /
            edge;
    }

    // 近さを0～1に制限
    proximity = Math.max(
        0,
        Math.min(1, proximity)
    );

    // ===================================
    // エリアを離れたら加速をリセット
    // ===================================

    if(direction === 0)
    {
        scrollStartTime = null;
        scrollDirection = 0;
    }
    else
    {
        // 方向を変えた場合もリセット
        if(scrollDirection !== direction)
        {
            scrollDirection = direction;
            scrollStartTime = timestamp;
        }

        // ===================================
        // 端に留まっている時間
        // ===================================

        const elapsed =
            timestamp - scrollStartTime;

        // 約1.5秒で最大加速
        const acceleration = Math.min(
            1,
            elapsed / 1500
        );

        // ===================================
        // スクロール速度
        // ===================================

        const speed =
            3 +
            18 * proximity * proximity +
            12 * acceleration * proximity;

        // 画面の更新間隔を補正
        const deltaTime =
            lastScrollFrameTime === null
                ? 16.67
                : Math.min(
                    50,
                    timestamp - lastScrollFrameTime
                );

        const frameScale =
            deltaTime / 16.67;

// ===================================
// スクロール可能範囲を取得
// ===================================

const maxScroll = Math.max(
    0,
    list.scrollHeight - list.clientHeight
);

const nextScroll =
    list.scrollTop +
    direction * speed * frameScale;

// 上端0 ～ 下端maxScrollに制限
list.scrollTop = Math.max(
    0,
    Math.min(
        maxScroll,
        nextScroll
    )
);
    }

    lastScrollFrameTime = timestamp;

    // ドラッグ表示を更新
    updateVisual();

    frameId =
        requestAnimationFrame(autoScroll);
}

            // ===================================
            // ドラッグ中
            // ===================================

            function onMove(moveEvent)
            {
                if(
                    moveEvent.pointerId !==
                    pointerId
                )
                {
                    return;
                }

                pointerY =
                    moveEvent.clientY;

                updateVisual();
            }

            // ===================================
            // 終了処理
            // ===================================

            async function finish(cancelled = false)
            {
                if(!active)
                {
                    return;
                }

                active = false;

                cancelAnimationFrame(frameId);

                handle.removeEventListener(
                    "pointermove",
                    onMove
                );

                handle.removeEventListener(
                    "pointerup",
                    onUp
                );

                handle.removeEventListener(
                    "pointercancel",
                    onCancel
                );

                // 見た目を元に戻す
                rows.forEach(r =>
                {
                    r.style.transform = "";
                });

                row.classList.remove("dragging");

                if(handle.hasPointerCapture(pointerId))
                {
                    handle.releasePointerCapture(
                        pointerId
                    );
                }

                // キャンセル・移動なし
                if(cancelled || from === to)
                {
                    return;
                }

// ===================================
// 保存データを移動
// Web Locks対応
// ===================================

// 保存処理中なら中止
if(characterSlotSaveState.busy)
{
    renderCharacterSaveManager(
        list.scrollTop
    );

    return;
}

characterSlotSaveState.busy = true;

let success = false;
// 保存処理の計測開始
const saveMoveStart = performance.now();
try
{
    success =
        await updateCharacterSaveSlotsWithLock(
            slots =>
            {
                // 元のスロットを取り出す
                const [moved] =
                    slots.splice(from, 1);

                // 移動先へ挿入
                slots.splice(
                    to,
                    0,
                    moved
                );

                return true;
            }
        );
}
finally
{
    recordPerformanceTime(
        "保存整理：ロック・保存処理",
        performance.now() - saveMoveStart
    );

    characterSlotSaveState.busy = false;
}
if(!success)
{
    // 保存失敗時は保存済みの状態に戻す
    renderCharacterSaveManager(
        list.scrollTop
    );

    return;
}
                // ===================================
                // 紐づきスロットを更新
                // ===================================

                if(currentSaveSlot !== null)
                {
                    const currentIndex =
                        currentSaveSlot - 1;

                    let newIndex = currentIndex;

                    if(currentIndex === from)
                    {
                        newIndex = to;
                    }
                    else if(
                        from < to &&
                        currentIndex > from &&
                        currentIndex <= to
                    )
                    {
                        newIndex--;
                    }
                    else if(
                        from > to &&
                        currentIndex >= to &&
                        currentIndex < from
                    )
                    {
                        newIndex++;
                    }

                    currentSaveSlot =
                        newIndex + 1;

                    updateCurrentSaveSlotDisplay();
                }

                // ===================================
                // 一覧を再描画
                // ===================================

                renderCharacterSaveManager(
                    list.scrollTop
                );
            }

            function onUp(upEvent)
            {
                if(
                    upEvent.pointerId ===
                    pointerId
                )
                {
                    finish(false);
                }
            }

            function onCancel(cancelEvent)
            {
                if(
                    cancelEvent.pointerId ===
                    pointerId
                )
                {
                    finish(true);
                }
            }

            handle.addEventListener(
                "pointermove",
                onMove
            );

            handle.addEventListener(
                "pointerup",
                onUp
            );

            handle.addEventListener(
                "pointercancel",
                onCancel
            );

            frameId =
                requestAnimationFrame(
                    autoScroll
                );
        }
    );
}
// =======================================
// スロット選択処理
// =======================================

function handleCharacterSaveSlotClick(
    mode,
    slotNumber,
    saved
)
{
// ===================================
// ロード
// ===================================

if(mode === "load")
{
    if(!saved)
    {
        return;
    }

    const ok = confirm(
        `スロット${slotNumber}をロードしますか？\n` +
        "現在編集中のデータは置き換えられます。"
    );

    if(!ok)
    {
        return;
    }

    try
    {
        // キャラクターを復元
        applyCharacterSaveData(
            saved.data
        );

        // ロードしたスロットに紐づけ
        currentSaveSlot =
            slotNumber;

        updateCurrentSaveSlotDisplay();

        // 保存画面を閉じる
        closeCharacterSaveModal();

        alert(
            `スロット${slotNumber}をロードしました。`
        );
    }
    catch(error)
    {
        console.error(
            "キャラクターの復元に失敗:",
            error
        );

        alert(
            "ロードに失敗しました。コンソールを確認してください。"
        );
    }

    return;
}

    // ===================================
    // 保存
    // ===================================

    if(saved)
    {
        const ok = confirm(
            `スロット${slotNumber}には保存データがあります。\n上書きしますか？`
        );

        if(!ok)
        {
            return;
        }
    }

// ===================================
// 保存名の入力画面へ進む
// ===================================

openCharacterSaveNameEditor(
    slotNumber
);
}
// =======================================
// セーブ・ロードボタン初期化
// =======================================

function initializeCharacterSaveButtons()
{
console.log("セーブボタン初期化開始");
const manageButton =
    document.getElementById(
        "manageCharacterSavesButton"
    );
    const saveButton =
        document.getElementById(
            "saveCharacterButton"
        );

    const overwriteButton =
        document.getElementById(
            "overwriteCharacterButton"
        );

    const loadButton =
        document.getElementById(
            "loadCharacterButton"
        );

    const closeButton =
        document.getElementById(
            "characterSaveModalClose"
        );
// =======================================
// エクスポート・インポート初期化
// =======================================

const exportButton =
    document.getElementById(
        "exportCharacterSavesButton"
    );

const importButton =
    document.getElementById(
        "importCharacterSavesButton"
    );

const importInput =
    document.getElementById(
        "importCharacterSavesInput"
    );

// ===================================
// エクスポート
// ===================================

exportButton?.addEventListener(
    "click",
    exportCharacterSaves
);

// ===================================
// インポートボタン
// ===================================

importButton?.addEventListener(
    "click",
    () =>
    {
        importInput?.click();
    }
);

// ===================================
// ファイル選択
// ===================================

importInput?.addEventListener(
    "change",
    async event =>
    {
        const file =
            event.target.files?.[0];

        if(file)
        {
            await importCharacterSaves(file);
        }

        // 同じファイルを再選択できるようにする
        event.target.value = "";
    }
);
    console.log("保存ボタン:", saveButton);
console.log("上書き保存ボタン:", overwriteButton);
console.log("ロードボタン:", loadButton);
console.log("閉じるボタン:", closeButton);
// ===================================
// 保存データの整理
// ===================================

manageButton?.addEventListener(
    "click",
    () =>
    {
        openCharacterSaveModal("manage");
    }
);
    // ===================================
    // 通常保存
    // ===================================

    saveButton?.addEventListener(
        "click",
        () =>
        {
          console.log("保存ボタンが押されました");
          openCharacterSaveModal("save");
        }
    );

    // ===================================
    // 上書き保存
    // ===================================

overwriteButton?.addEventListener(
    "click",
    async () =>
    {
        if(characterSlotSaveState.busy)
        {
            return;
        }

        if(currentSaveSlot === null)
        {
            openCharacterSaveModal("save");
            return;
        }

        const slotNumber = currentSaveSlot;

        overwriteButton.disabled = true;

        try
        {
            const success =
                await saveCharacterToSlot(
                    slotNumber
                );

            if(success)
            {
                alert(
                    `スロット${slotNumber}に上書き保存しました。`
                );
            }
        }
        finally
        {
            overwriteButton.disabled = false;
        }
    }
);    
    // ===================================
    // ロード
    // ===================================

    loadButton?.addEventListener(
        "click",
        () =>
        {
            openCharacterSaveModal("load");
        }
    );

    // ===================================
    // 閉じる
    // ===================================

    closeButton?.addEventListener(
        "click",
        closeCharacterSaveModal
    );

    updateCurrentSaveSlotDisplay();
}
// =======================================
// 保存名用の職業略称
// =======================================

function getSaveJobShortName(selectId)
{
    const select =
        document.getElementById(selectId);

    if(!select || !select.value)
    {
        return "";
    }

    const name =
        select.selectedOptions[0]
            ?.textContent.trim() ?? "";

    if(name === "未転職")
    {
        return "";
    }

    const jobId =
        Number(select.value);

    // ===================================
    // マスター職の判定
    // ===================================

    if(
        Number.isInteger(jobId) &&
        jobId >= 2101 &&
        jobId <= 2114
    )
    {
        const baseJob =
            jobData.find(
                job => job.id === jobId - 100
            );

        if(baseJob)
        {
            const shortName =
                SAVE_JOB_SHORT_NAMES[
                    baseJob.職業名
                ];

            if(shortName)
            {
                return shortName + "M";
            }
        }
    }

    // 通常職業
    return SAVE_JOB_SHORT_NAMES[name] ?? name;
}
// =======================================
// デフォルトの保存名を生成
// =======================================

function getDefaultCharacterSaveName()
{
    // ===================================
    // 共通：選択欄の表示名を取得
    // ===================================

    function getSelectedText(id)
    {
        const select =
            document.getElementById(id);

        return select
            ?.selectedOptions[0]
            ?.textContent.trim() ?? "";
    }

    const npcName =
        document.getElementById(
            "npcSelect"
        )?.value ?? "";

    const currentJob =
        getSaveJobShortName(
            "currentJobSelect"
        );

    const previousJob =
        getSaveJobShortName(
            "previousJobSelect"
        );

    // ===================================
    // 現職・前職の組み合わせ
    // ===================================

    function getJobText()
    {
        const currentJobId =
            Number(
                document.getElementById(
                    "currentJobSelect"
                )?.value
            );

        const isMaster =
            currentJobId >= 2101 &&
            currentJobId <= 2114;

        // 現職がマスター職
        if(isMaster)
        {
            return currentJob;
        }

        // 未転職、または前職なし
        if(!previousJob)
        {
            return currentJob;
        }

        return (
            currentJob +
            `(${previousJob})`
        );
    }

    // ===================================
    // NPC
    // ===================================

    if(
        npcName &&
        npcName !== "ユーザーメイク"
    )
    {
        const periodId =
            document.getElementById(
                "npcPeriodSelect"
            )?.value;

        const npcVersions =
            npcData.filter(
                npc => npc.名前 === npcName
            );

        const npc =
            npcVersions.length === 1
                ? npcVersions[0]
                : npcData.find(
                    npc =>
                        String(npc.id) ===
                        String(periodId)
                );

        // 転職可能なNPC
        if(npc?.現職 === "転職可")
        {
            return npcName + currentJob;
        }

        // 転職不可能なNPC
        return npcName;
    }

    // ===================================
    // ユーザーメイク
    // ===================================

    const raceName =
        getSelectedText("raceSelect");

    const jobText =
        getJobText();

    // ===================================
    // 魔造生物
    // ===================================

    if(raceName === "魔造生物")
    {
        const materialName =
            getSelectedText(
                "materialSelect"
            );

        return (
            materialName + jobText
        ) || "キャラクター";
    }

    // ===================================
    // 魔造生物以外
    // ===================================

    const personalityName =
        getSelectedText(
            "personality1Select"
        );

    const personalityShort =
        SAVE_PERSONALITY_SHORT_NAMES[
            personalityName
        ] ?? personalityName;

    return (
        raceName +
        jobText +
        personalityShort
    ) || "キャラクター";
}
// =======================================
// JST基準のファイル名用日時
// =======================================
function getJstFileTimestamp()
{
    const parts =
        new Intl.DateTimeFormat(
            "en-US",
            {
                timeZone: "Asia/Tokyo",
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hourCycle: "h23"
            }
        ).formatToParts(new Date());

    const values = {};

    for(const part of parts)
    {
        if(part.type !== "literal")
        {
            values[part.type] = part.value;
        }
    }

    return (
        `${values.year}-${values.month}-${values.day}_` +
        `${values.hour}-${values.minute}-${values.second}_JST`
    );
}
// =======================================
// 保存データのエクスポート
// =======================================

function exportCharacterSaves()
{
    try
    {
        // 正式な100スロット
        const slots =
            getCharacterSaveSlots();

        // 現在編集中のキャラクターも取得
        const draft = {
            version: SAVE_DATA_VERSION,

            savedAt:
                new Date().toISOString(),

            currentSaveSlot,

            data: getCharacterSaveData()
        };

        // エクスポートデータ
        const exportData = {
            format: "character-save-backup",

            version: SAVE_DATA_VERSION,

            exportedAt:
                new Date().toISOString(),

            slots,

            draft
        };

        const json =
            JSON.stringify(
                exportData,
                null,
                2
            );

        // ===================================
        // JSONファイルを生成
        // ===================================

        const blob = new Blob(
            [json],
            {
                type:
                    "application/json;charset=utf-8"
            }
        );

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement("a");

        const date =
            new Date()
                .toISOString()
                .slice(0, 10);

        link.href = url;

        link.download =
            `character_backup_${getJstFileTimestamp()}.json`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        // ダウンロード開始後に解放
        setTimeout(
            () => URL.revokeObjectURL(url),
            1000
        );
    }
    catch(error)
    {
        console.error(
            "エクスポート失敗:",
            error
        );

        alert(
            "保存データの書き出しに失敗しました。"
        );
    }
}
// =======================================
// インポートデータの検証
// =======================================

function validateCharacterImportData(data)
{
    if(
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    )
    {
        throw new Error(
            "JSONの形式が正しくありません"
        );
    }

    if(data.format !== "character-save-backup")
    {
        throw new Error(
            "このシミュレーターのバックアップファイルではありません"
        );
    }

    if(data.version !== SAVE_DATA_VERSION)
    {
        throw new Error(
            "対応していない保存データのバージョンです"
        );
    }

    if(
        !Array.isArray(data.slots) ||
        data.slots.length !== SAVE_SLOT_COUNT
    )
    {
        throw new Error(
            "セーブスロット数が正しくありません"
        );
    }

    // キャラクターデータの基本形式
    function validCharacter(character)
    {
        return (
            character &&
            typeof character === "object" &&
            !Array.isArray(character) &&
            Array.isArray(character.equipment) &&
            character.equipment.length === 60
        );
    }

    for(const slot of data.slots)
    {
        if(slot === null)
        {
            continue;
        }

        if(
            !slot ||
            typeof slot !== "object" ||
            Array.isArray(slot) ||
            slot.version !== SAVE_DATA_VERSION ||
            !validCharacter(slot.data) ||
            (
                slot.name !== undefined &&
                (
                    typeof slot.name !== "string" ||
                    slot.name.length > 100
                )
            )
        )
        {
            throw new Error(
                "スロット内に不正な保存データがあります"
            );
        }
    }

    const draft = data.draft;

    if(
        !draft ||
        typeof draft !== "object" ||
        draft.version !== SAVE_DATA_VERSION ||
        !validCharacter(draft.data)
    )
    {
        throw new Error(
            "編集中データの形式が正しくありません"
        );
    }

    const slotNumber = draft.currentSaveSlot;

    if(
        slotNumber !== null &&
        (
            !Number.isInteger(slotNumber) ||
            slotNumber < 1 ||
            slotNumber > SAVE_SLOT_COUNT ||
            data.slots[slotNumber - 1] === null
        )
    )
    {
        throw new Error(
            "編集中データの保存スロット情報が不正です"
        );
    }

    return true;
}
// =======================================
// 保存データのインポート
// Web Locks対応
// =======================================

async function importCharacterSaves(file)
{
if(!canPerformManualSaveOperation())
{
    return;
}
    if(!file)
    {
        return false;
    }

    // 競合状態ではインポートしない
    if(!canWriteLocalSave())
    {
        return false;
    }

    try
    {
        // ===================================
        // JSONの読み込み・検証
        // ===================================

        const text =
            await file.text();

        const data =
            JSON.parse(text);

        validateCharacterImportData(data);

        const savedCount =
            data.slots.filter(
                slot => slot !== null
            ).length;

        // ===================================
        // インポート確認
        // ===================================

        const ok = confirm(
            `保存データをインポートしますか？\n\n` +
            `保存済みスロット：${savedCount}件\n\n` +
            "現在の100スロットと編集中データはすべて置き換えられます。\n" +
            "この操作を元に戻すには、事前に作成したバックアップが必要です。"
        );

        if(!ok)
        {
            return false;
        }

        // 確認画面の操作中に競合していないか
        if(!canWriteLocalSave())
        {
            return false;
        }

        // ===================================
        // 自動保存を一時停止
        // ===================================

        const previousAutoSaveReady =
            characterAutoSaveReady;

        characterAutoSaveReady = false;

        // ===================================
        // Web Locksでインポート
        // ===================================

        let success = false;
        let failureReason = null;
        let failureDetails = null;
        try
        {
// ===================================
// インポート失敗理由を取得
// ===================================


success =
    await writeCharacterImportWithLock(
        data,
        () => true,
        (reason, details) =>
        {
            failureReason = reason;
            failureDetails = details ?? null;
        }
    );
// ===================================
// ロールバック失敗時は自動保存を停止
// ===================================

if(
    !success &&
    failureReason === "rollback-failed"
)
{
    characterAutoSaveReady = false;

    console.error(
        "[JSONインポート]",
        "復旧に失敗したため、自動保存を停止しました。"
    );

    alert(
        "⚠ 保存データの復旧に失敗しました。\n" +
        "自動保存を停止しています。\n" +
        "JSONバックアップを確認してください。"
    );

    return false;
}
        }
        finally
        {
            // インポート失敗時は元の状態へ
if(!success)
{
characterAutoSaveReady =
    failureReason !== "rollback-failed" &&
    failureReason !== "recovery-cleanup-failed" &&
    failureReason !== "recovery-prepare-failed" &&
    failureReason !== "pending-recovery" &&
    previousAutoSaveReady &&
    !localSaveConflictState.detected;
}
        }

if(!success)
{
    // ===================================
    // 復旧情報の作成・削除失敗
    // ===================================

    if(
        failureReason === "recovery-prepare-failed" ||
        failureReason === "recovery-cleanup-failed"
    )
    {
        const error = {
            code: failureReason,
            recoveryMayRemain:
                failureDetails?.recoveryMayRemain ?? null
        };

        alert(
            getSaveRecoveryErrorMessage(error)
        );

        return false;
    }

    // ===================================
    // 未処理の復旧情報
    // ===================================

    if(failureReason === "pending-recovery")
    {
        alert(
            "未処理の保存復旧情報が残っています。\n" +
            "保存データを保護するため、インポートを中止しました。\n\n" +
            "復旧情報を確認してください。"
        );

        return false;
    }

    // ===================================
    // その他の失敗
    // ===================================

    alert(
        "インポートを完了できませんでした。\n" +
        "保存データの状態を確認してください。"
    );

    return false;
}        
        // ===================================
        // インポート成功
        // ===================================

        // 自動保存は停止したまま
        // 再読み込み後に復元する
        window.location.reload();

        return true;
    }
    catch(error)
    {
        console.error(
            "インポート失敗:",
            error
        );

        alert(
            `インポートに失敗しました。\n${error.message}`
        );

        return false;
    }
}
// =======================================
// クラウドログイン状態表示
// =======================================

function updateCloudAuthUI(user)
{
    // ログインフォームの表示を更新
    updateCloudLoginFormVisibility(user);
    const status =
        document.getElementById(
            "cloudAuthStatus"
        );
    updateCloudAutoSyncIndicator();
    const loginForm =
        document.getElementById(
            "cloudLoginForm"
        );

    const loggedInArea =
        document.getElementById(
            "cloudLoggedInArea"
        );

    const userEmail =
        document.getElementById(
            "cloudUserEmail"
        );

    if(!status || !loginForm ||
       !loggedInArea || !userEmail)
    {
        return;
    }

    if(user)
    {
        status.textContent =
            "クラウド：ログイン中";

        status.classList.add(
            "logged-in"
        );

        loginForm.hidden = true;
        loggedInArea.hidden = false;

        userEmail.textContent =
            user.email ?? "";
    }
    else
    {
        status.textContent =
            "クラウド：未ログイン";

        status.classList.remove(
            "logged-in"
        );

        loginForm.hidden = false;
        loggedInArea.hidden = true;

        userEmail.textContent = "";
    }
}
// =======================================
// クラウドログインフォームの表示切り替え
// =======================================

function updateCloudLoginFormVisibility(user)
{
    const formArea =
        document.getElementById(
            "cloudLoginFormArea"
        );

    if(!formArea)
    {
        return;
    }

    // ログイン中はフォームを隠す
    formArea.style.display =
        user ? "none" : "";
}
// =======================================
// クラウド認証の初期化
// =======================================

async function initializeCloudAuth()
{
    const modal =
        document.getElementById(
            "cloudAuthModal"
        );

    const openButton =
        document.getElementById(
            "cloudAuthButton"
        );

    const closeButton =
        document.getElementById(
            "cloudAuthClose"
        );

    const form =
        document.getElementById(
            "cloudLoginForm"
        );

    const emailInput =
        document.getElementById(
            "cloudEmailInput"
        );

    const passwordInput =
        document.getElementById(
            "cloudPasswordInput"
        );

    const loginButton =
        document.getElementById(
            "cloudLoginButton"
        );

    const signupButton =
        document.getElementById(
            "cloudSignUpButton"
        );

    const logoutButton =
        document.getElementById(
            "cloudLogoutButton"
        );

    const message =
        document.getElementById(
            "cloudAuthMessage"
        );

    // 二重登録を防止
    if(!modal || modal.dataset.initialized === "true")
    {
        return;
    }

    modal.dataset.initialized = "true";

    // 既存の表示階層の影響を避ける
    if(modal.parentElement !== document.body)
    {
        document.body.appendChild(modal);
    }

    function setMessage(text)
    {
        message.textContent = text;
    }

    function setBusy(busy)
    {
        loginButton.disabled = busy;
        signupButton.disabled = busy;
        logoutButton.disabled = busy;
    }

    function closeModal()
    {
        modal.hidden = true;
        passwordInput.value = "";
    }

    // ===================================
    // 画面を開く
    // ===================================

    openButton.addEventListener(
        "click",
        () =>
        {
            modal.hidden = false;
            setMessage("");

            if(
                !document.getElementById(
                    "cloudLoginForm"
                ).hidden
            )
            {
                emailInput.focus();
            }
        }
    );

    closeButton.addEventListener(
        "click",
        closeModal
    );

    // Escapeキー
    modal.addEventListener(
        "keydown",
        event =>
        {
            if(event.key === "Escape")
            {
                closeModal();
            }
        }
    );
// =======================================
// ウィンドウ外クリックで閉じる
// =======================================

modal.addEventListener(
    "click",
    event =>
    {
        // 暗い背景を直接クリックした場合だけ閉じる
        if(event.target === modal)
        {
            closeModal();
        }
    }
);
    // ===================================
    // ログイン
    // ===================================

    form.addEventListener(
        "submit",
        async event =>
        {
            event.preventDefault();

            const email =
                emailInput.value.trim();

            const password =
                passwordInput.value;

            setBusy(true);
            setMessage("ログインしています...");

            try
            {
                const { data, error } =
                    await cloudSupabase.auth
                        .signInWithPassword({
                            email,
                            password
                        });

                if(error)
                {
                    throw error;
                }

                updateCloudAuthUI(
                    data.user
                );

                passwordInput.value = "";

                setMessage(
                    "ログインしました。"
                );
            }
            catch(error)
            {
                console.error(error);

                setMessage(
                    `ログイン失敗：${error.message}`
                );
            }
            finally
            {
                setBusy(false);
            }
        }
    );

    // ===================================
    // 新規登録
    // ===================================

    signupButton.addEventListener(
        "click",
        async () =>
        {
            const email =
                emailInput.value.trim();

            const password =
                passwordInput.value;

            if(!form.reportValidity())
            {
                return;
            }

            setBusy(true);
            setMessage("登録しています...");

            try
            {
                const redirectUrl =
                    window.location.origin +
                    window.location.pathname;

                const { data, error } =
                    await cloudSupabase.auth
                        .signUp({
                            email,
                            password,

                            options: {
                                emailRedirectTo:
                                    redirectUrl
                            }
                        });

                if(error)
                {
                    throw error;
                }

                passwordInput.value = "";

                if(data.session)
                {
                    updateCloudAuthUI(data.user);

                    setMessage(
                        "アカウントを登録しました。"
                    );
                }
                else
                {
                    setMessage(
                        "確認メールを送信しました。" +
                        "メール内のリンクから登録を完了してください。"
                    );
                }
            }
            catch(error)
            {
                console.error(error);

                setMessage(
                    `登録失敗：${error.message}`
                );
            }
            finally
            {
                setBusy(false);
            }
        }
    );

    // ===================================
    // ログアウト
    // ===================================

    logoutButton.addEventListener(
        "click",
        async () =>
        {
            setBusy(true);
            setMessage("ログアウトしています...");

            try
            {
                const { error } =
                    await cloudSupabase.auth
                        .signOut();

                if(error)
                {
                    throw error;
                }

                updateCloudAuthUI(null);

                setMessage(
                    "ログアウトしました。"
                );
            }
            catch(error)
            {
                console.error(error);

                setMessage(
                    `ログアウト失敗：${error.message}`
                );
            }
            finally
            {
                setBusy(false);
            }
        }
    );

    // ===================================
    // 認証状態の変化を監視
    // ===================================

    cloudSupabase.auth.onAuthStateChange(
        (_event, session) =>
        {
            updateCloudAuthUI(
                session?.user ?? null
            );
        }
    );

    // ===================================
    // 起動時のログイン状態を確認
    // ===================================

    try
    {
        const { data, error } =
            await cloudSupabase.auth.getUser();

        if(error && error.name !== "AuthSessionMissingError")
        {
            console.warn(
                "クラウド認証状態の取得:",
                error
            );
        }

        updateCloudAuthUI(
            data?.user ?? null
        );
    }
    catch(error)
    {
        console.error(
            "クラウド認証初期化失敗:",
            error
        );

        setMessage(
            "クラウド認証状態を確認できませんでした。"
        );
    }
}
// =======================================
// クラウド保存データを取得
// =======================================

async function getCloudCharacterSave()
{
    // 現在ログインしているユーザーを取得
    const { data, error: authError } =
        await cloudSupabase.auth.getUser();

    if(authError || !data?.user)
    {
        throw new Error(
            "クラウドにログインしていません"
        );
    }

    const userId = data.user.id;

    // ===================================
    // 保存データを取得
    // ===================================

    const { data: saved, error } =
        await cloudSupabase
            .from("character_saves")
            .select(
                "user_id, save_data, revision, updated_at"
            )
            .eq("user_id", userId)
            .maybeSingle();

    if(error)
    {
        throw error;
    }

    return {
        userId,
        saved
    };
}
// =======================================
// クラウド保存状態を表示
// =======================================

async function checkCloudCharacterSave()
{
    const info =
        document.getElementById(
            "cloudSaveInfo"
        );

    if(!info)
    {
        return;
    }

    info.textContent =
        "クラウドの保存状態を確認中...";

    try
    {
        const { saved } =
            await getCloudCharacterSave();

        if(!saved)
        {
            info.textContent =
                "クラウドの保存状態：データなし";

            return;
        }

        const saveData =
            saved.save_data;

        const slots =
            Array.isArray(saveData?.slots)
                ? saveData.slots
                : [];

        const savedCount =
            slots.filter(
                slot => slot !== null
            ).length;

        const updatedAt =
            new Date(
                saved.updated_at
            ).toLocaleString("ja-JP");

        info.textContent =
            `クラウド保存済み：${savedCount}件\n` +
            `更新番号：${saved.revision}\n` +
            `最終更新：${updatedAt}`;
    }
    catch(error)
    {
        console.error(
            "クラウド保存状態の取得失敗:",
            error
        );

        info.textContent =
            "クラウド保存状態の取得に失敗しました";
    }
}
// =======================================
// JSONのプロパティ順序を統一
// =======================================

function normalizeJsonForComparison(value)
{
    // 配列の場合
    if(Array.isArray(value))
    {
        return value.map(
            item => normalizeJsonForComparison(item)
        );
    }

    // オブジェクトの場合
    if(
        value !== null &&
        typeof value === "object"
    )
    {
        const normalized = {};

        // キーを並べ替える
        const keys =
            Object.keys(value).sort();

        for(const key of keys)
        {
            normalized[key] =
                normalizeJsonForComparison(
                    value[key]
                );
        }

        return normalized;
    }

    // 文字列・数値・真偽値・null
    return value;
}

// =======================================
// キャラクター比較用データの正規化
// =======================================
function normalizeCharacterForComparison(data)
{
    if(
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    )
    {
        return data;
    }

    // ===================================
    // 保存対象の入力情報だけを抽出
    // ===================================

    const normalized =
        pickCharacterSaveFields(data);

    // ===================================
    // フォームの選択値を維持
    // ===================================

    if(
        Object.prototype.hasOwnProperty.call(
            data,
            "formValues"
        )
    )
    {
        normalized.formValues =
            structuredClone(data.formValues);
    }

    // ===================================
    // 素材IDの型を統一
    // ===================================

    if(
        normalized.material !== undefined &&
        normalized.material !== null
    )
    {
        normalized.material =
            String(normalized.material);
    }

    return normalized;
}

// =======================================
// セーブスロット比較用データの整理
// =======================================

function normalizeSaveSlotForComparison(slot)
{
    // 空きスロット
    if(slot === null)
    {
        return null;
    }

    // 元の保存データを変更しない
    const result = structuredClone(slot);

    // キャラクター部分だけ正規化
    result.data =
        normalizeCharacterForComparison(
            result.data
        );

    return result;
}
// =======================================
// クラウド同期用データ全体の整理
// =======================================

function normalizeCloudSnapshotForComparison(snapshot)
{
    return {
        // ===================================
        // 100スロット
        // ===================================

        slots: snapshot.slots.map(
            slot =>
                normalizeSaveSlotForComparison(
                    slot
                )
        ),

        // ===================================
        // 編集中データ
        // ===================================

        draft: {
            currentSaveSlot:
                snapshot.draft.currentSaveSlot,

            data:
                normalizeCharacterForComparison(
                    snapshot.draft.data
                )
        }
    };
}
// =======================================
// クラウドとローカルの保存内容を比較
// =======================================

function isSameCloudSnapshot(a, b)
{
    const normalizedA =
        normalizeCloudSnapshotForComparison(a);

    const normalizedB =
        normalizeCloudSnapshotForComparison(b);

    return isSameJsonData(
        normalizedA,
        normalizedB
    );
}
// =======================================
// JSONの内容を比較
// =======================================

function isSameJsonData(a, b)
{
    return (
        JSON.stringify(
            normalizeJsonForComparison(a)
        ) ===
        JSON.stringify(
            normalizeJsonForComparison(b)
        )
    );
}
// =======================================
// JSONデータの差異を詳しく調べる
// =======================================

function findJsonDifferences(
    a,
    b,
    path = "",
    results = [],
    maxResults = 30
)
{
    if(results.length >= maxResults)
    {
        return results;
    }

    // 両方が同じ値なら終了
    if(Object.is(a, b))
    {
        return results;
    }

    // ===================================
    // 配列の場合
    // ===================================

    if(Array.isArray(a) && Array.isArray(b))
    {
        const length =
            Math.max(a.length, b.length);

        for(let i = 0; i < length; i++)
        {
            findJsonDifferences(
                a[i],
                b[i],
                `${path}[${i}]`,
                results,
                maxResults
            );

            if(results.length >= maxResults)
            {
                break;
            }
        }

        return results;
    }

    // ===================================
    // オブジェクトの場合
    // ===================================

    if(
        a !== null &&
        b !== null &&
        typeof a === "object" &&
        typeof b === "object" &&
        !Array.isArray(a) &&
        !Array.isArray(b)
    )
    {
        const keys = new Set([
            ...Object.keys(a),
            ...Object.keys(b)
        ]);

        for(const key of keys)
        {
            const nextPath =
                path
                    ? `${path}.${key}`
                    : key;

            findJsonDifferences(
                a[key],
                b[key],
                nextPath,
                results,
                maxResults
            );

            if(results.length >= maxResults)
            {
                break;
            }
        }

        return results;
    }

    // ===================================
    // 値の違いを記録
    // ===================================

    results.push({
        path,
        local: a,
        cloud: b
    });

    return results;
}
// =======================================
// クラウドとローカルの保存データ比較
// =======================================

async function compareCloudCharacterSave()
{
    const info =
        document.getElementById("cloudSaveInfo");

    const button =
        document.getElementById("cloudCompareButton");

    if(!info || !button)
    {
        return;
    }

    button.disabled = true;

    info.textContent =
        "保存データを比較しています...";

    try
    {
        // ===================================
        // クラウドのデータを取得
        // ===================================

        const { saved } =
            await getCloudCharacterSave();

        if(!saved)
        {
            info.textContent =
                "クラウドに保存データがありません。";

            return;
        }

        const cloudData =
            saved.save_data;

        // ===================================
        // クラウドデータの形式を検証
        // ===================================

        validateCharacterImportData(cloudData);

        // ===================================
        // ローカルのデータを取得
        // ===================================

        const localSlots =
            getCharacterSaveSlots();

        const localDraft = {
            currentSaveSlot,

            data: getCharacterSaveData()
        };

        // ===================================
        // 比較対象を作成
        // ===================================

        const cloudSlots =
            cloudData.slots;

        const cloudDraft = {
            currentSaveSlot:
                cloudData.draft.currentSaveSlot,

            data:
                cloudData.draft.data
        };

        // ===================================
        // スロットごとの比較
        // ===================================

        const differentSlots = [];

for(let i = 0; i < SAVE_SLOT_COUNT; i++)
{
    const local =
        normalizeSaveSlotForComparison(
            localSlots[i]
        );

    const cloud =
        normalizeSaveSlotForComparison(
            cloudSlots[i]
        );

    if(!isSameJsonData(local, cloud))
    {
        differentSlots.push(i + 1);
    }
}
        // ===================================
        // 編集中データの比較
        // ===================================

const comparableLocalDraft = {
    currentSaveSlot:
        localDraft.currentSaveSlot,

    data:
        normalizeCharacterForComparison(
            localDraft.data
        )
};

const comparableCloudDraft = {
    currentSaveSlot:
        cloudDraft.currentSaveSlot,

    data:
        normalizeCharacterForComparison(
            cloudDraft.data
        )
};

const draftDifferent =
    !isSameJsonData(
        comparableLocalDraft,
        comparableCloudDraft
    );
// =======================================
// 編集中データの差異をコンソールに表示
// =======================================

if(draftDifferent)
{
    const differences =
        findJsonDifferences(
    comparableLocalDraft,
    comparableCloudDraft
        );

    console.group(
        "クラウドとローカルの編集中データの差異"
    );

    console.table(differences);

    console.groupEnd();
}
        // ===================================
        // 保存件数
        // ===================================

        const localCount =
            localSlots.filter(
                slot => slot !== null
            ).length;

        const cloudCount =
            cloudSlots.filter(
                slot => slot !== null
            ).length;

        // ===================================
        // 結果表示
        // ===================================

        let result =
            `【ローカル】\n` +
            `保存済み：${localCount}件\n\n` +
            `【クラウド】\n` +
            `保存済み：${cloudCount}件\n` +
            `更新番号：${saved.revision}\n\n`;

        if(differentSlots.length === 0)
        {
            result +=
                "セーブスロット：一致\n";
        }
        else
        {
            result +=
                `異なるスロット：${differentSlots.length}件\n`;

            result +=
                `対象：${differentSlots.join(", ")}\n`;
        }

        result +=
            draftDifferent
                ? "編集中データ：差異あり\n"
                : "編集中データ：一致\n";

        const allMatched =
            differentSlots.length === 0 &&
            !draftDifferent;

        result += allMatched
            ? "\n比較結果：一致しています"
            : "\n比較結果：差異があります";

        info.textContent = result;
    }
    catch(error)
    {
        console.error(
            "クラウド比較失敗:",
            error
        );

        info.textContent =
            `比較に失敗しました：${error.message}`;
    }
    finally
    {
        button.disabled = false;
    }
}
// =======================================
// クラウドから保存データを復元
// =======================================

async function restoreCloudCharacterSave()
{
if(!canPerformManualSaveOperation())
{
    return;
}
    // 別タブで保存変更があれば手動復元を中止
if(!canWriteLocalSave())
{
    return;
}
    const info =
        document.getElementById(
            "cloudSaveInfo"
        );

    const button =
        document.getElementById(
            "cloudRestoreButton"
        );

    if(!info || !button)
    {
        return;
    }

    button.disabled = true;

    info.textContent =
        "クラウドデータを取得しています...";

    try
    {
        // ===================================
        // クラウドデータを取得
        // ===================================

        const { saved } =
            await getCloudCharacterSave();

        if(!saved)
        {
            info.textContent =
                "クラウドに保存データがありません。";

            return;
        }

        const cloudData =
            saved.save_data;

        // ===================================
        // データ形式の検証
        // ===================================

        validateCharacterImportData(
            cloudData
        );

        // ===================================
        // ローカルデータを取得
        // ===================================

        const localSlots =
            getCharacterSaveSlots();

        const localDraft = {
            currentSaveSlot,

            data: getCharacterSaveData()
        };

        const cloudDraft = {
            currentSaveSlot:
                cloudData.draft.currentSaveSlot,

            data:
                cloudData.draft.data
        };

        // ===================================
        // 差異を確認
        // ===================================

        let differentSlotCount = 0;

        for(let i = 0; i < SAVE_SLOT_COUNT; i++)
        {
if(
    !isSameJsonData(
        normalizeSaveSlotForComparison(
            localSlots[i]
        ),

        normalizeSaveSlotForComparison(
            cloudData.slots[i]
        )
    )
)
{
    differentSlotCount++;
}
        }

const draftDifferent =
    !isSameJsonData(
        {
            currentSaveSlot:
                localDraft.currentSaveSlot,

            data:
                normalizeCharacterForComparison(
                    localDraft.data
                )
        },
        {
            currentSaveSlot:
                cloudDraft.currentSaveSlot,

            data:
                normalizeCharacterForComparison(
                    cloudDraft.data
                )
        }
    );
        // ===================================
        // 差異がない場合
        // ===================================

        if(
            differentSlotCount === 0 &&
            !draftDifferent
        )
        {
            info.textContent =
                "ローカルとクラウドのデータは一致しています。\n" +
                "復元する必要はありません。";

            return;
        }

        // ===================================
        // 復元内容を確認
        // ===================================

        const cloudCount =
            cloudData.slots.filter(
                slot => slot !== null
            ).length;

        const localCount =
            localSlots.filter(
                slot => slot !== null
            ).length;

        const updatedAt =
            new Date(
                saved.updated_at
            ).toLocaleString("ja-JP");

        const ok = confirm(
            "クラウドデータを復元しますか？\n\n" +

            "【現在のローカル】\n" +
            `保存済み：${localCount}件\n\n` +

            "【クラウド】\n" +
            `保存済み：${cloudCount}件\n` +
            `更新番号：${saved.revision}\n` +
            `最終更新：${updatedAt}\n\n` +

            "【差異】\n" +
            `異なるスロット：${differentSlotCount}件\n` +
            `編集中データ：${draftDifferent ? "差異あり" : "一致"}\n\n` +

            "復元すると現在のローカルデータが置き換わります。\n\n" +
            "先にJSONバックアップを作成しておくことをおすすめします。"
        );

        if(!ok)
        {
            info.textContent =
                "クラウドからの復元をキャンセルしました。";

            return;
        }
// ===================================
// 復元実行前のローカル保存競合確認
// ===================================

if(!canWriteLocalSave())
{
    info.textContent =
        "別タブで保存データが変更されているため、復元を中止しました。";

    return;
}

        // ===================================
        // JSONインポート機能を再利用
        // ===================================

        const json =
            JSON.stringify(cloudData);

        const blob =
            new Blob(
                [json],
                {
                    type:
                        "application/json"
                }
            );

        // 既存のインポート処理を利用
        await importCharacterSaves(blob);
    }
    catch(error)
    {
        console.error(
            "クラウド復元失敗:",
            error
        );

        info.textContent =
            `クラウドからの復元に失敗しました：${error.message}`;
    }
    finally
    {
        button.disabled = false;
    }
}
// =======================================
// クラウドへの初回アップロード
// =======================================

async function uploadInitialCharacterSave()
{
    const info =
        document.getElementById(
            "cloudSaveInfo"
        );

    const button =
        document.getElementById(
            "cloudInitialUploadButton"
        );

    if(!info || !button)
    {
        return;
    }

    button.disabled = true;

    try
    {
        // ===================================
        // クラウドの既存データを確認
        // ===================================

        const { userId, saved } =
            await getCloudCharacterSave();

        if(saved)
        {
            alert(
                "クラウドには既に保存データがあります。\n" +
                "誤った上書きを防ぐため、初回アップロードは実行しません。"
            );

            return;
        }

        // ===================================
        // 現在のローカルデータを取得
        // ===================================

        const slots =
            getCharacterSaveSlots();

        const draft = {
            version: SAVE_DATA_VERSION,

            savedAt:
                new Date().toISOString(),

            currentSaveSlot,

            data: getCharacterSaveData()
        };

        // 既存のJSON形式に合わせる
        const saveData = {
            format: "character-save-backup",

            version: SAVE_DATA_VERSION,

            exportedAt:
                new Date().toISOString(),

            slots,

            draft
        };

        const savedCount =
            slots.filter(
                slot => slot !== null
            ).length;

        // ===================================
        // 保存前の確認
        // ===================================

        const ok = confirm(
            "現在の保存データをクラウドへ登録しますか？\n\n" +
            `保存済みスロット：${savedCount}件\n` +
            "編集中データ：あり\n\n" +
            "クラウドにデータがない場合のみ登録します。"
        );

        if(!ok)
        {
            return;
        }

        info.textContent =
            "クラウドへ保存しています...";

        // ===================================
        // 新規データとして登録
        // ===================================

        const { error } =
            await cloudSupabase
                .from("character_saves")
                .insert({
                    user_id: userId,
                    save_data: saveData
                });

        if(error)
        {
            throw error;
        }

        // ===================================
        // 保存成功
        // ===================================

        info.textContent =
            "クラウドへの初回保存が完了しました";

        await checkCloudCharacterSave();

        alert(
            "クラウドへの保存が完了しました！"
        );
    }
    catch(error)
    {
        console.error(
            "クラウドへの初回保存失敗:",
            error
        );

        info.textContent =
            "クラウドへの保存に失敗しました";

        alert(
            `クラウド保存失敗：${error.message}`
        );
    }
    finally
    {
        button.disabled = false;
    }
}
// =======================================
// クラウド保存ボタンの初期化
// =======================================

function initializeCloudSaveButtons()
{
    const checkButton =
        document.getElementById(
            "cloudCheckButton"
        );

    const uploadButton =
        document.getElementById(
            "cloudInitialUploadButton"
        );

// =======================================
// クラウド比較ボタン
// =======================================

const compareButton =
    document.getElementById(
        "cloudCompareButton"
    );

if(compareButton)
{
    compareButton.addEventListener(
        "click",
        compareCloudCharacterSave
    );
}
    if(checkButton)
    {
        checkButton.addEventListener(
            "click",
            checkCloudCharacterSave
        );
    }

    if(uploadButton)
    {
        uploadButton.addEventListener(
            "click",
            uploadInitialCharacterSave
        );
    }
// =======================================
// クラウド復元ボタン
// =======================================

const restoreButton =
    document.getElementById(
        "cloudRestoreButton"
    );

if(restoreButton)
{
    restoreButton.addEventListener(
        "click",
        restoreCloudCharacterSave
    );
}
// =======================================
// 同期基準登録
// =======================================

const registerBaseButton =
    document.getElementById(
        "cloudRegisterBaseButton"
    );

registerBaseButton?.addEventListener(
    "click",
    registerCloudSyncBase
);


// =======================================
// クラウド更新保存
// =======================================

const updateButton =
    document.getElementById(
        "cloudUpdateButton"
    );

updateButton?.addEventListener(
    "click",
    updateCloudCharacterSave
);
// =======================================
// 自動アップロード ON / OFF
// =======================================

const autoUploadButton =
    document.getElementById(
        "cloudAutoUploadButton"
    );

autoUploadButton?.addEventListener(
    "click",
    async () =>
    {
        if(cloudAutoUploadState.busy)
        {
            return;
        }

        if(cloudAutoUploadState.enabled)
        {
            stopCloudAutoUpload(
                "自動アップロードをOFFにしました。"
            );
        }
        else
        {
            await startCloudAutoUpload();
        }
    }
);

// ログアウトやアカウント変更時に停止
cloudSupabase.auth.onAuthStateChange(
    (_event, session) =>
    {
        if(
            cloudAutoUploadState.enabled &&
            session?.user?.id !==
                cloudAutoUploadState.userId
        )
        {
            stopCloudAutoUpload(
                "ログイン状態が変わったため自動アップロードを停止しました。"
            );
        }
    }
);
// =======================================
// 自動ダウンロード ON / OFF
// =======================================

const autoDownloadButton =
    document.getElementById(
        "cloudAutoDownloadButton"
    );

autoDownloadButton?.addEventListener(
    "click",
    async () =>
    {
        if(
            cloudAutoDownloadState.busy ||
            cloudAutoDownloadState.starting
        )
        {
            return;
        }

        if(cloudAutoDownloadState.enabled)
        {
            stopCloudAutoDownload(
                "自動ダウンロードをOFFにしました。"
            );
        }
        else
        {
            await startCloudAutoDownload();
        }
    }
);


// =======================================
// ログアウト時に停止
// =======================================

cloudSupabase.auth.onAuthStateChange(
    (_event, session) =>
    {
        if(
            cloudAutoDownloadState.enabled &&
            session?.user?.id !==
                cloudAutoDownloadState.userId
        )
        {
            stopCloudAutoDownload(
                "ログイン状態が変わったため停止しました。"
            );
        }
    }
);

// =======================================
// 双方向自動同期 ON / OFF
// =======================================

const autoSyncButton =
    document.getElementById(
        "cloudAutoSyncButton"
    );

autoSyncButton?.addEventListener(
    "click",
    async () =>
    {
// ON中なら通信中でもOFF操作を受け付ける
if(cloudAutoSyncState.enabled)
{
    stopCloudAutoSync(
        "クラウド自動同期をOFFにしました。"
    );

    return;
}

// OFFからONにする場合は処理中なら拒否
if(
    cloudAutoSyncState.busy ||
    cloudAutoSyncState.starting
)
{
    return;
}

await handleCloudAutoSyncStart();
    }
);    
}
// =======================================
// クラウド同期の基準番号
// =======================================

// ログインユーザーごと・タブごとに管理

function getCloudRevisionKey(userId)
{
    return `character_cloud_revision_${userId}`;
}


// =======================================
// 同期基準番号を取得
// =======================================

function getCloudBaseRevision(userId)
{
    const value =
        sessionStorage.getItem(
            getCloudRevisionKey(userId)
        );

    if(value === null)
    {
        return null;
    }

    const revision = Number(value);

    if(
        !Number.isSafeInteger(revision) ||
        revision < 1
    )
    {
        return null;
    }

    return revision;
}


// =======================================
// 同期基準番号を保存
// =======================================

function setCloudBaseRevision(userId, revision)
{
    if(
        !Number.isSafeInteger(revision) ||
        revision < 1
    )
    {
        throw new Error(
            "更新番号が正しくありません"
        );
    }

    sessionStorage.setItem(
        getCloudRevisionKey(userId),
        String(revision)
    );
}
// =======================================
// 同期基準を確認・登録
// =======================================

async function registerCloudSyncBase()
{
    const info =
        document.getElementById(
            "cloudSaveInfo"
        );

    const button =
        document.getElementById(
            "cloudRegisterBaseButton"
        );

    if(!info || !button)
    {
        return;
    }

    button.disabled = true;

    try
    {
        const { userId, saved } =
            await getCloudCharacterSave();

        if(!saved)
        {
            throw new Error(
                "クラウドに保存データがありません"
            );
        }

        const cloudData =
            saved.save_data;

        validateCharacterImportData(
            cloudData
        );

        // ===================================
        // ローカルの保存内容
        // ===================================

        const localSlots =
            getCharacterSaveSlots();

        const localDraft = {
            currentSaveSlot,
            data: getCharacterSaveData()
        };

        const cloudDraft = {
            currentSaveSlot:
                cloudData.draft.currentSaveSlot,

            data:
                cloudData.draft.data
        };

        // ===================================
        // 内容が一致するか確認
        // ===================================

const slotsMatched =
    isSameJsonData(
        localSlots.map(
            normalizeSaveSlotForComparison
        ),

        cloudData.slots.map(
            normalizeSaveSlotForComparison
        )
    );
const draftMatched =
    isSameJsonData(
        {
            currentSaveSlot:
                localDraft.currentSaveSlot,

            data:
                normalizeCharacterForComparison(
                    localDraft.data
                )
        },
        {
            currentSaveSlot:
                cloudDraft.currentSaveSlot,

            data:
                normalizeCharacterForComparison(
                    cloudDraft.data
                )
        }
    );
        if(!slotsMatched || !draftMatched)
        {
            info.textContent =
                "同期基準を登録できません。\n" +
                "ローカルとクラウドの内容が異なります。\n" +
                "先にデータを比較・確認してください。";

            return;
        }

        // ===================================
        // 一致した場合のみ基準を登録
        // ===================================

        const revision =
            Number(saved.revision);

        setCloudBaseRevision(
            userId,
            revision
        );

        info.textContent =
            "同期基準の登録が完了しました。\n" +
            `基準更新番号：${revision}\n` +
            "クラウドへの更新保存が可能です。";
    }
    catch(error)
    {
        console.error(
            "同期基準登録失敗:",
            error
        );

        info.textContent =
            `同期基準の登録に失敗しました：${error.message}`;
    }
    finally
    {
        button.disabled = false;
    }
}
// =======================================
// クラウドへの更新保存
// =======================================

async function updateCloudCharacterSave()
{
    const info =
        document.getElementById(
            "cloudSaveInfo"
        );

    const button =
        document.getElementById(
            "cloudUpdateButton"
        );

    if(!info || !button)
    {
        return;
    }

    button.disabled = true;

    try
    {
        // ===================================
        // ログインユーザーを取得
        // ===================================

        const { data, error: authError } =
            await cloudSupabase.auth.getUser();

        if(authError || !data?.user)
        {
            throw new Error(
                "クラウドにログインしていません"
            );
        }

        const userId = data.user.id;

        // ===================================
        // 同期基準番号を取得
        // ===================================

        const baseRevision =
            getCloudBaseRevision(userId);

        if(baseRevision === null)
        {
            info.textContent =
                "同期基準が登録されていません。\n" +
                "先に「同期基準を登録」を実行してください。";

            return;
        }

        // ===================================
        // ローカルのデータを取得
        // ===================================

        const slots =
            getCharacterSaveSlots();

        const draft = {
            version: SAVE_DATA_VERSION,

            savedAt:
                new Date().toISOString(),

            currentSaveSlot,

            data: getCharacterSaveData()
        };

        const saveData = {
            format: "character-save-backup",

            version: SAVE_DATA_VERSION,

            exportedAt:
                new Date().toISOString(),

            slots,

            draft
        };

        // ===================================
        // データ形式の検証
        // ===================================

        validateCharacterImportData(
            saveData
        );

        // ===================================
        // 保存確認
        // ===================================

        const savedCount =
            slots.filter(
                slot => slot !== null
            ).length;

        const ok = confirm(
            "現在のローカルデータをクラウドへ保存しますか？\n\n" +
            `保存済みスロット：${savedCount}件\n` +
            `同期基準番号：${baseRevision}\n\n` +
            "クラウドが別の端末で更新されている場合は、保存を拒否します。"
        );

        if(!ok)
        {
            return;
        }

        info.textContent =
            "クラウドへ更新保存しています...";

        // ===================================
        // 更新番号が一致する場合だけ保存
        // ===================================

        const { data: newRevision, error } =
            await cloudSupabase.rpc(
                "update_character_saves_if_revision",
                {
                    p_expected_revision:
                        baseRevision,

                    p_save_data:
                        saveData
                }
            );

        if(error)
        {
            throw error;
        }

        // ===================================
        // 競合が発生した場合
        // ===================================

        if(newRevision === null)
        {
            info.textContent =
                "⚠ クラウド保存を中止しました。\n\n" +
                "別の端末でデータが更新された可能性があります。\n" +
                "現在のローカルデータは変更していません。\n" +
                "クラウドとローカルを比較してください。";

            alert(
                "クラウドの更新番号が一致しません。\n" +
                "データを保護するため、上書きを中止しました。"
            );

            return;
        }

        // ===================================
        // 更新成功
        // ===================================

        const revision =
            Number(newRevision);

        setCloudBaseRevision(
            userId,
            revision
        );

        info.textContent =
            "クラウドへの更新保存が完了しました。\n" +
            `更新番号：${revision}`;

        alert(
            "クラウドへの更新保存が完了しました！"
        );
    }
    catch(error)
    {
        console.error(
            "クラウド更新保存失敗:",
            error
        );

        info.textContent =
            `クラウド更新保存に失敗しました：${error.message}`;
    }
    finally
    {
        button.disabled = false;
    }
}
// =======================================
// クラウド自動アップロード状態
// =======================================

const cloudAutoUploadState = {
    enabled: false,
    starting: false,
    busy: false,

    userId: null,

    // 最後にクラウドへ保存した内容
    lastUploadedSignature: null,

    // 変更検出
    pendingSignature: null,
    pendingSince: 0,

    timer: null
};


// =======================================
// 自動アップロード状態の表示
// =======================================

function setCloudAutoUploadStatus(message)
{
    const status =
        document.getElementById(
            "cloudAutoUploadStatus"
        );

    const button =
        document.getElementById(
            "cloudAutoUploadButton"
        );

    if(status)
    {
        status.textContent = message;
    }

    if(button)
    {
        button.textContent =
            cloudAutoUploadState.enabled
                ? "自動アップロード：ON"
                : "自動アップロード：OFF";

        button.dataset.enabled =
            cloudAutoUploadState.enabled
                ? "true"
                : "false";

        button.setAttribute(
            "aria-pressed",
            String(cloudAutoUploadState.enabled)
        );

        button.disabled =
            cloudAutoUploadState.starting;
    }
}
// =======================================
// クラウド自動ダウンロード状態
// =======================================

const cloudAutoDownloadState = {
    enabled: false,
    starting: false,
    busy: false,

    userId: null,

    // 同期開始時のローカル内容
    baseSignature: null,

    timer: null
};
// =======================================
// 双方向自動同期の状態管理
// =======================================

const cloudAutoSyncState = {

    // 自動同期が有効か
    enabled: false,

    // 開始処理中か
    starting: false,

    // 同期処理中か
    busy: false,

    // 競合が発生しているか
    conflict: false,

    // 同期対象のユーザーID
    userId: null,

    // 最後に同期した更新番号
    baseRevision: null,

    // 最後に同期したデータの比較情報
    baseSignature: null,

    // 定期確認用タイマー
    timer: null,

    // OFF操作や再開始を識別する番号
    generation: 0,

// ===================================
// 複数タブの同期担当管理
// ===================================

// 同期担当ロックを保持しているか
    ownsTabLock: false,

// ロック解放用
    releaseTabLock: null,

// ロック取得処理中か
    acquiringTabLock: false,

// 現在実行中の同期処理ID
    activeProcessId: null,

// 初回データ確認中
    checking: false,

// 現在実行中の開始準備処理ID
    activePrepareId: null,

// 現在実行中の初回データ確認ID
    activeCheckId: null,    
};
// =======================================
// 双方向自動同期の再開設定
// =======================================

const CLOUD_AUTO_SYNC_RESUME_KEY =
    "cloudAutoSyncResume_v1";


// 自動再開設定を保存
function saveCloudAutoSyncResume(userId)
{
    sessionStorage.setItem(
        CLOUD_AUTO_SYNC_RESUME_KEY,
        JSON.stringify({
            userId
        })
    );
}


// 自動再開設定を取得
function getCloudAutoSyncResume()
{
    try
    {
        const text =
            sessionStorage.getItem(
                CLOUD_AUTO_SYNC_RESUME_KEY
            );

        return text
            ? JSON.parse(text)
            : null;
    }
    catch(error)
    {
        console.error(error);
        return null;
    }
}


// 自動再開設定を削除
function clearCloudAutoSyncResume()
{
    sessionStorage.removeItem(
        CLOUD_AUTO_SYNC_RESUME_KEY
    );
}
// =======================================
// 双方向同期の基準を設定
// =======================================

function setCloudAutoSyncBase(
    userId,
    revision,
    snapshot
)
{
    const sync = cloudAutoSyncState;

    if(
        !userId ||
        !Number.isSafeInteger(revision) ||
        revision < 1
    )
    {
        throw new Error(
            "自動同期の基準情報が不正です"
        );
    }

    sync.userId = userId;

    sync.baseRevision = revision;

    sync.baseSignature =
        getCloudSnapshotSignature(
            snapshot
        );
}
// =======================================
// 同期基準からローカルが変更されたか
// =======================================

function hasCloudAutoSyncLocalChanges()
{
    const sync = cloudAutoSyncState;

    if(sync.baseSignature === null)
    {
        return null;
    }

    const snapshot =
        getCurrentCloudSnapshot();

    const signature =
        getCloudSnapshotSignature(
            snapshot
        );

    return signature !== sync.baseSignature;
}
// =======================================
// 同期基準からクラウドが変更されたか
// =======================================

function hasCloudAutoSyncCloudChanges(
    revision
)
{
    const sync = cloudAutoSyncState;

    if(sync.baseRevision === null)
    {
        return null;
    }

    if(
        !Number.isSafeInteger(revision) ||
        revision < 1
    )
    {
        throw new Error(
            "クラウドの更新番号が不正です"
        );
    }

    // 更新番号が戻った場合は異常
    if(revision < sync.baseRevision)
    {
        throw new Error(
            "クラウドの更新番号が以前より小さくなっています"
        );
    }

    return revision > sync.baseRevision;
}
// =======================================
// 双方向同期の処理方向を判定
// =======================================

function getCloudAutoSyncDirection(
    cloudRevision
)
{
    const localChanged =
        hasCloudAutoSyncLocalChanges();

    const cloudChanged =
        hasCloudAutoSyncCloudChanges(
            cloudRevision
        );

    // 同期基準がない
    if(
        localChanged === null ||
        cloudChanged === null
    )
    {
        return "uninitialized";
    }

    // ローカルとクラウドの両方が変更
    if(localChanged && cloudChanged)
    {
        return "conflict";
    }

    // ローカルのみ変更
    if(localChanged)
    {
        return "upload";
    }

    // クラウドのみ変更
    if(cloudChanged)
    {
        return "download";
    }

    // どちらも変更なし
    return "none";
}
// =======================================
// 双方向自動同期の状態を初期化
// =======================================

function resetCloudAutoSyncState()
{
    const sync = cloudAutoSyncState;

    if(sync.timer !== null)
    {
        clearInterval(sync.timer);
    }

    sync.enabled = false;
    sync.starting = false;
    sync.busy = false;
    sync.conflict = false;

    sync.userId = null;
    sync.baseRevision = null;
    sync.baseSignature = null;

    sync.timer = null;
}
// =======================================
// 双方向自動同期の判定結果を表示
// =======================================

function showCloudAutoSyncDirection(direction)
{
    const messages = {
        none: "変更なし",
        upload: "ローカルに変更あり → アップロード対象",
        download: "クラウドに変更あり → ダウンロード対象",
        conflict: "競合：ローカルとクラウドの両方に変更あり",
        uninitialized: "同期基準が未設定"
    };

    const message =
        messages[direction] ?? "不明な状態";

    console.log(
        "[クラウド同期]",
        message
    );

    return message;
}
// =======================================
// 双方向同期開始前の状態を確認
// =======================================

async function checkCloudAutoSyncInitialState()
{
    // 通信前のローカル状態
    const beforeSnapshot =
        getCurrentCloudSnapshot();

    const beforeSignature =
        getCloudSnapshotSignature(
            beforeSnapshot
        );

    try
    {
        // クラウドデータを取得
        const { userId, saved } =
            await getCloudCharacterSave();

        // 通信後のローカル状態
        const currentSnapshot =
            getCurrentCloudSnapshot();

        const currentSignature =
            getCloudSnapshotSignature(
                currentSnapshot
            );

        // 通信中に変更された場合
        if(
            beforeSignature !==
            currentSignature
        )
        {
            return {
                status: "local-changed",
                userId
            };
        }

        // クラウドにデータがない場合
        if(!saved)
        {
            return {
                status: "cloud-empty",
                userId,
                localSnapshot: currentSnapshot
            };
        }

        const revision =
            Number(saved.revision);

        if(
            !Number.isSafeInteger(revision) ||
            revision < 1
        )
        {
            throw new Error(
                "クラウドの更新番号が不正です"
            );
        }

        // 保存形式を検証
        validateCharacterImportData(
            saved.save_data
        );

        const cloudSnapshot = {
            slots: saved.save_data.slots,

            draft: {
                currentSaveSlot:
                    saved.save_data.draft.currentSaveSlot,

                data:
                    saved.save_data.draft.data
            }
        };

        // 内容が一致する場合
        if(
            isSameCloudSnapshot(
                currentSnapshot,
                cloudSnapshot
            )
        )
        {
            return {
                status: "same",
                userId,
                revision
            };
        }

        // 内容が異なる場合
        return {
            status: "different",
            userId,
            revision,
            localSnapshot: currentSnapshot,
            cloudSnapshot
        };
    }
    catch(error)
    {
        console.error(
            "初回同期状態の確認失敗:",
            error
        );

        return {
            status: "error",
            message: error.message
        };
    }
}
// =======================================
// 初回同期のデータ選択ダイアログ
// =======================================

function showCloudSyncChoiceDialog()
{
    return new Promise(resolve =>
    {
        const dialog =
            document.getElementById(
                "cloudSyncChoiceDialog"
            );

        const cloudButton =
            document.getElementById(
                "cloudSyncChooseCloudButton"
            );

        const localButton =
            document.getElementById(
                "cloudSyncChooseLocalButton"
            );

        const cancelButton =
            document.getElementById(
                "cloudSyncChooseCancelButton"
            );

        if(
            !dialog ||
            !cloudButton ||
            !localButton ||
            !cancelButton
        )
        {
            resolve("cancel");
            return;
        }

        // 選択結果を確定
        function finish(result)
        {
            dialog.close();
            resolve(result);
        }

        // クラウドを選択
        cloudButton.onclick = () =>
        {
            finish("cloud");
        };

        // ローカルを選択
        localButton.onclick = () =>
        {
            finish("local");
        };

        // キャンセル
        cancelButton.onclick = () =>
        {
            finish("cancel");
        };

        // Escキーによるキャンセル
        dialog.oncancel = event =>
        {
            event.preventDefault();
            finish("cancel");
        };

        dialog.showModal();
    });
}
// =======================================
// 双方向同期の開始準備
// =======================================

async function prepareCloudAutoSync()
{
    const sync = cloudAutoSyncState;
// ===================================
// 開始準備の世代番号を記録
// ===================================

const prepareGeneration =
    sync.generation;

// ===================================
// 開始準備処理を識別するID
// ===================================

const prepareId = Symbol(
    "cloud-auto-sync-prepare"
);

sync.activePrepareId = prepareId;
    
    if(sync.starting || sync.busy)
    {
        return false;
    }

    if(
        cloudAutoUploadState.enabled ||
        cloudAutoUploadState.starting ||
        cloudAutoUploadState.busy ||
        cloudAutoDownloadState.enabled ||
        cloudAutoDownloadState.starting ||
        cloudAutoDownloadState.busy
    )
    {
        console.warn(
            "[クラウド同期] 既存の自動アップロード・ダウンロードをOFFにしてください。"
        );

        return false;
    }

    sync.starting = true;

    try
    {
// ===================================
// 開始準備中のボタン表示を更新
// ===================================

setCloudAutoSyncStatus(
    "クラウド自動同期の開始準備中...",
    "checking"
);
        // 通信前のローカル状態を記録
        const beforeSnapshot =
            getCurrentCloudSnapshot();

        const beforeSignature =
            getCloudSnapshotSignature(
                beforeSnapshot
            );

        // クラウドの最新データを取得
        const { userId, saved } =
            await getCloudCharacterSave();

        if(!saved)
        {
            throw new Error(
                "クラウドに保存データがありません"
            );
        }

        const revision =
            Number(saved.revision);

        if(
            !Number.isSafeInteger(revision) ||
            revision < 1
        )
        {
            throw new Error(
                "クラウドの更新番号が不正です"
            );
        }

        validateCharacterImportData(
            saved.save_data
        );

        // 現在の同期基準番号を確認
        const baseRevision =
            getCloudBaseRevision(userId);

        if(baseRevision !== revision)
        {
            throw new Error(
                "同期基準番号が一致していません。\n" +
                "先にクラウド比較と同期基準登録を行ってください。"
            );
        }

        // クラウドの比較用データを作成
        const cloudSnapshot = {
            slots: saved.save_data.slots,

            draft: {
                currentSaveSlot:
                    saved.save_data.draft.currentSaveSlot,

                data:
                    saved.save_data.draft.data
            }
        };

        // 通信後のローカル状態を確認
        const currentSnapshot =
            getCurrentCloudSnapshot();

        const currentSignature =
            getCloudSnapshotSignature(
                currentSnapshot
            );

        if(
            currentSignature !== beforeSignature
        )
        {
            throw new Error(
                "通信中にローカルデータが変更されました"
            );
        }

        if(
            !isSameCloudSnapshot(
                currentSnapshot,
                cloudSnapshot
            )
        )
        {
            throw new Error(
                "ローカルとクラウドの内容が一致していません"
            );
        }

        // 同期基準を設定
        setCloudAutoSyncBase(
            userId,
            revision,
            currentSnapshot
        );

        sync.conflict = false;

        console.log(
            "[クラウド同期] 開始準備完了",
            {
                userId,
                revision
            }
        );

        return true;
    }
    catch(error)
    {
        console.error(
            "[クラウド同期] 開始準備失敗:",
            error
        );

        return false;
    }
finally
{
    // ===================================
    // 現在の開始準備処理だけが状態を解除
    // ===================================

    if(sync.activePrepareId === prepareId)
    {
        sync.activePrepareId = null;
        sync.starting = false;

        // ===================================
        // 現在の表示状態を維持して更新
        // ===================================

        const statusElement =
            document.getElementById(
                "cloudAutoSyncStatus"
            );

        setCloudAutoSyncStatus(
            statusElement?.textContent ?? "",
            statusElement?.dataset.status ?? "idle"
        );
    }
}
}
// =======================================
// 実際のクラウドから同期方向を判定
// =======================================

async function checkCloudAutoSyncDirection()
{
    const sync = cloudAutoSyncState;

    if(
        sync.busy ||
        sync.starting ||
        sync.userId === null ||
        sync.baseRevision === null ||
        sync.baseSignature === null
    )
    {
        return "uninitialized";
    }

    sync.busy = true;

    try
    {
        // 通信前のローカル状態
        const beforeSnapshot =
            getCurrentCloudSnapshot();

        const beforeSignature =
            getCloudSnapshotSignature(
                beforeSnapshot
            );

        // クラウドの最新情報を取得
        const { userId, saved } =
            await getCloudCharacterSave();

        if(userId !== sync.userId)
        {
            throw new Error(
                "ログインアカウントが変更されました"
            );
        }

        if(!saved)
        {
            throw new Error(
                "クラウドに保存データがありません"
            );
        }

        const revision =
            Number(saved.revision);

        if(
            !Number.isSafeInteger(revision) ||
            revision < 1
        )
        {
            throw new Error(
                "クラウドの更新番号が不正です"
            );
        }

        validateCharacterImportData(
            saved.save_data
        );

        // 通信後のローカル状態
        const afterSnapshot =
            getCurrentCloudSnapshot();

        const afterSignature =
            getCloudSnapshotSignature(
                afterSnapshot
            );

        if(beforeSignature !== afterSignature)
        {
            console.warn(
                "[クラウド同期] 通信中にローカルが変更されました。再判定します。"
            );
        }

        // 現在のローカル状態と更新番号で判定
        const direction =
            getCloudAutoSyncDirection(
                revision
            );

        sync.conflict =
            direction === "conflict";

        showCloudAutoSyncDirection(
            direction
        );

        return direction;
    }
    catch(error)
    {
        console.error(
            "[クラウド同期] 更新確認失敗:",
            error
        );

        return "error";
    }
    finally
    {
        sync.busy = false;
    }
}

// =======================================
// 自動ダウンロード状態の表示
// =======================================

function setCloudAutoDownloadStatus(message)
{
    const auto = cloudAutoDownloadState;

    const status =
        document.getElementById(
            "cloudAutoDownloadStatus"
        );

    const button =
        document.getElementById(
            "cloudAutoDownloadButton"
        );

    if(status)
    {
        status.textContent = message;
    }

    if(button)
    {
        button.textContent =
            auto.enabled
                ? "自動ダウンロード：ON"
                : "自動ダウンロード：OFF";

        button.dataset.enabled =
            String(auto.enabled);

        button.setAttribute(
            "aria-pressed",
            String(auto.enabled)
        );

        button.disabled =
            auto.starting || auto.busy;
    }
}
// =======================================
// 現在の保存データを取得
// =======================================

function getCurrentCloudSnapshot()
{
    return {
        slots: getCharacterSaveSlots(),

        draft: {
            currentSaveSlot,

            data: getCharacterSaveData()
        }
    };
}


// =======================================
// クラウド同期用の比較文字列
// =======================================

function getCloudSnapshotSignature(snapshot)
{
    const normalized =
        normalizeCloudSnapshotForComparison(
            snapshot
        );

    return JSON.stringify(
        normalizeJsonForComparison(
            normalized
        )
    );
}


// =======================================
// クラウド保存用データを生成
// =======================================

function createCloudSavePayload(snapshot)
{
    const now =
        new Date().toISOString();

    return {
        format: "character-save-backup",

        version: SAVE_DATA_VERSION,

        exportedAt: now,

        slots: snapshot.slots,

        draft: {
            version: SAVE_DATA_VERSION,

            savedAt: now,

            currentSaveSlot:
                snapshot.draft.currentSaveSlot,

            data:
                snapshot.draft.data
        }
    };
}
// =======================================
// 自動アップロード停止
// =======================================

function stopCloudAutoUpload(
    message = "自動アップロードを停止しました。"
)
{
    if(cloudAutoUploadState.timer !== null)
    {
        clearInterval(
            cloudAutoUploadState.timer
        );

        cloudAutoUploadState.timer = null;
    }

    cloudAutoUploadState.enabled = false;

    cloudAutoUploadState.userId = null;

    cloudAutoUploadState.pendingSignature = null;
    cloudAutoUploadState.pendingSince = 0;

    cloudAutoUploadState.lastUploadedSignature = null;

    setCloudAutoUploadStatus(message);
}
// =======================================
// 自動ダウンロード停止
// =======================================

function stopCloudAutoDownload(
    message = "自動ダウンロードを停止しました。"
)
{
    const auto = cloudAutoDownloadState;

    if(auto.timer !== null)
    {
        clearInterval(auto.timer);
        auto.timer = null;
    }

    auto.enabled = false;
    auto.userId = null;
    auto.baseSignature = null;

    setCloudAutoDownloadStatus(message);
}
// =======================================
// 双方向同期用アップロード共通入口
// =======================================

async function uploadCloudAutoSyncSnapshot()
{
    // ===================================
    // 復旧情報がある場合はアップロード禁止
    // ===================================

    if(!canWriteWithoutPendingRecovery())
    {
        throw createCloudRestoreError(
            "pending-recovery",
            "未処理の保存復旧情報があるため、アップロードを中止しました。"
        );
    }
const sync = cloudAutoSyncState;
const generation = sync.generation;
const wasEnabled = sync.enabled;
    // ===================================
    // 同期基準の確認
    // ===================================

    if(
        !sync.userId ||
        sync.baseRevision === null ||
        sync.baseSignature === null
    )
    {
        throw new Error(
            "クラウド同期の基準情報がありません"
        );
    }

    // ===================================
    // 既存の自動同期との重複を防止
    // ===================================

    if(
        cloudAutoUploadState.enabled ||
        cloudAutoUploadState.busy ||
        cloudAutoDownloadState.enabled ||
        cloudAutoDownloadState.busy
    )
    {
        throw new Error(
            "既存の自動アップロード・ダウンロードが動作中です"
        );
    }

    // ===================================
    // 現在のローカルデータを取得
    // ===================================

    const snapshot =
        getCurrentCloudSnapshot();

    const signature =
        getCloudSnapshotSignature(
            snapshot
        );

    // 変更がなければ保存しない
    if(signature === sync.baseSignature)
    {
        return {
            status: "none"
        };
    }

    // ===================================
    // クラウドの現在状態を取得
    // ===================================

    const { userId, saved } =
        await getCloudCharacterSave();
if(
    !canContinueCloudAutoSync(
        generation,
        wasEnabled
    )
)
{
    return {
        status: "cancelled"
    };
}
    if(userId !== sync.userId)
    {
        throw new Error(
            "ログインアカウントが変更されました"
        );
    }

    if(!saved)
    {
        throw new Error(
            "クラウドに保存データがありません"
        );
    }

    const cloudRevision =
        Number(saved.revision);

    if(
        !Number.isSafeInteger(cloudRevision) ||
        cloudRevision < 1
    )
    {
        throw new Error(
            "クラウドの更新番号が不正です"
        );
    }

    // ===================================
    // 更新番号の競合確認
    // ===================================

    if(cloudRevision !== sync.baseRevision)
    {
        return {
            status: "conflict",
            cloudRevision
        };
    }

    // ===================================
    // 通信中のローカル変更を確認
    // ===================================

    const latestSnapshot =
        getCurrentCloudSnapshot();

    const latestSignature =
        getCloudSnapshotSignature(
            latestSnapshot
        );

    if(latestSignature !== signature)
    {
        return {
            status: "local-changed"
        };
    }

// ===================================
// 実際の保存処理
// ===================================

const expectedRevision = sync.baseRevision;
// OFF操作後は新しい保存を開始しない
if(
    !canContinueCloudAutoSync(
        generation,
        wasEnabled
    )
)
{
    return {
        status: "cancelled"
    };
}
// ===================================
// クラウド送信直前の最終確認
// ===================================

if(!canWriteWithoutPendingRecovery())
{
    throw createCloudRestoreError(
        "pending-recovery",
        "クラウド送信直前に未処理の復旧情報を検出しました。"
    );
}
const result =
    await saveCloudSnapshotWithRevision(
        userId,
        expectedRevision,
        latestSnapshot
    );
// 保存中にOFFになった場合
if(
    !canContinueCloudAutoSync(
        generation,
        wasEnabled
    )
)
{
    return {
        status: "cancelled"
    };
}
// ===================================
// 競合した場合
// ===================================

if(result.status === "conflict")
{
    sync.conflict = true;
    sync.enabled = false;

    return {
        status: "conflict"
    };
}

// ===================================
// 保存成功
// ===================================

const revision = result.revision;

// 既存の同期基準番号を更新
setCloudBaseRevision(
    userId,
    revision
);

// 双方向同期の基準を更新
setCloudAutoSyncBase(
    userId,
    revision,
    latestSnapshot
);

sync.conflict = false;

return {
    status: "saved",
    revision
};
}
// =======================================
// 双方向同期用クラウドダウンロード
// =======================================

async function downloadCloudAutoSyncSnapshot()
{
    // ===================================
    // 復旧情報がある場合はダウンロード禁止
    // ===================================

    if(!canWriteWithoutPendingRecovery())
    {
        throw createCloudRestoreError(
            "pending-recovery",
            "未処理の保存復旧情報があるため、ダウンロードを中止しました。"
        );
    }
const sync = cloudAutoSyncState;
const generation = sync.generation;
const wasEnabled = sync.enabled;
    // ===================================
    // 同期基準の確認
    // ===================================

    if(
        !sync.userId ||
        sync.baseRevision === null ||
        sync.baseSignature === null
    )
    {
        throw new Error(
            "クラウド同期の基準情報がありません"
        );
    }

    // ===================================
    // 既存の自動同期との重複を防止
    // ===================================

    if(
        cloudAutoUploadState.enabled ||
        cloudAutoUploadState.busy ||
        cloudAutoDownloadState.enabled ||
        cloudAutoDownloadState.busy
    )
    {
        throw new Error(
            "既存の自動アップロード・ダウンロードが動作中です"
        );
    }

    // ===================================
    // 通信前のローカル状態を確認
    // ===================================

    const beforeSnapshot =
        getCurrentCloudSnapshot();

    const beforeSignature =
        getCloudSnapshotSignature(
            beforeSnapshot
        );

    if(beforeSignature !== sync.baseSignature)
    {
        return {
            status: "local-changed"
        };
    }

    // ===================================
    // クラウドデータを取得
    // ===================================

    const { userId, saved } =
        await getCloudCharacterSave();
if(
    !canContinueCloudAutoSync(
        generation,
        wasEnabled
    )
)
{
    return {
        status: "cancelled"
    };
}
    if(userId !== sync.userId)
    {
        throw new Error(
            "ログインアカウントが変更されました"
        );
    }

    if(!saved)
    {
        throw new Error(
            "クラウドに保存データがありません"
        );
    }

    const cloudRevision =
        Number(saved.revision);

    if(
        !Number.isSafeInteger(cloudRevision) ||
        cloudRevision < 1
    )
    {
        throw new Error(
            "クラウドの更新番号が不正です"
        );
    }

    // ===================================
    // 更新番号を確認
    // ===================================

    if(cloudRevision < sync.baseRevision)
    {
        throw new Error(
            "クラウドの更新番号が以前より小さくなっています"
        );
    }

    if(cloudRevision === sync.baseRevision)
    {
        return {
            status: "none"
        };
    }

    // ===================================
    // クラウドデータを検証
    // ===================================

    const cloudData =
        saved.save_data;

    validateCharacterImportData(
        cloudData
    );

    const cloudSnapshot = {
        slots: cloudData.slots,

        draft: {
            currentSaveSlot:
                cloudData.draft.currentSaveSlot,

            data:
                cloudData.draft.data
        }
    };

    // ===================================
    // 通信後のローカル状態を再確認
    // ===================================

    const latestSnapshot =
        getCurrentCloudSnapshot();

    const latestSignature =
        getCloudSnapshotSignature(
            latestSnapshot
        );

    if(latestSignature !== sync.baseSignature)
    {
        return {
            status: "local-changed"
        };
    }

    // ===================================
    // 内容が一致している場合
    // ===================================

    if(
        isSameCloudSnapshot(
            latestSnapshot,
            cloudSnapshot
        )
    )
    {
        setCloudBaseRevision(
            userId,
            cloudRevision
        );

        setCloudAutoSyncBase(
            userId,
            cloudRevision,
            latestSnapshot
        );

        return {
            status: "same",
            revision: cloudRevision
        };
    }

    // ===================================
    // ローカルへ反映
    // ===================================
// OFF操作後はローカルを上書きしない
if(
    !canContinueCloudAutoSync(
        generation,
        wasEnabled
    )
)
{
    return {
        status: "cancelled"
    };
}
// ===================================
// ロック取得後も同期継続状態を確認
// ===================================

await applyCloudDataToLocalStorageWithLock(
    cloudData,
    () =>
        canContinueCloudAutoSync(
            generation,
            wasEnabled
        )
);
    // ===================================
    // 同期基準番号を更新
    // ===================================

    setCloudBaseRevision(
        userId,
        cloudRevision
    );

    // 復元後の内容を新しい基準にする
    setCloudAutoSyncBase(
        userId,
        cloudRevision,
        cloudSnapshot
    );

    return {
        status: "downloaded",
        revision: cloudRevision
    };
}
// =======================================
// 双方向自動同期の状態表示
// =======================================

function setCloudAutoSyncStatus(
    message,
    type = "idle"
)
{
// ===================================
// ローカル保存競合中は競合表示を優先
// ===================================

if(localSaveConflictState.detected)
{
    type = "conflict";
}
    const sync = cloudAutoSyncState;

    const status =
        document.getElementById(
            "cloudAutoSyncStatus"
        );

    const button =
        document.getElementById(
            "cloudAutoSyncButton"
        );

    if(status)
    {
        status.textContent = message;

        // 状態ごとの色分け
        status.dataset.status = type;
    }

if(button)
{
    // ===================================
    // 開始準備中かどうか
    // ===================================

const isPreparing =
    !sync.enabled &&
    (sync.checking || sync.starting);
    // ===================================
    // ボタン表示
    // ===================================

    button.textContent =
        isPreparing
            ? "クラウド自動同期：準備中…"
            : sync.enabled
                ? "クラウド自動同期：ON"
                : "クラウド自動同期：OFF";

    button.dataset.enabled =
        String(sync.enabled);

    button.dataset.preparing =
        String(isPreparing);

    button.setAttribute(
        "aria-pressed",
        String(sync.enabled)
    );

    // ===================================
    // 操作可否
    // ===================================

    // 開始準備中は操作不可
    // 同期ON中は通信中でもOFFにできる
button.disabled =
    !sync.enabled &&
    (
        sync.checking ||
        sync.starting ||
        sync.busy
    );
}
updateCloudAutoSyncIndicator();    
}
// =======================================
// 双方向同期の実行継続を確認
// =======================================

function canContinueCloudAutoSync(
    generation,
    wasEnabled
)
{
    const sync = cloudAutoSyncState;

    // OFFからの手動実行は許可
    if(!wasEnabled)
    {
        return true;
    }

    // 実行開始後に停止・再開始された場合は拒否
    return (
        sync.enabled &&
        sync.generation === generation
    );
}
// =======================================
// 双方向自動同期を停止
// =======================================

function stopCloudAutoSync(
    message = "クラウド自動同期を停止しました。",
    conflict = false
)
{
    const sync = cloudAutoSyncState;
// ===================================
// 停止前の同期状態を記録
// ===================================

const wasRunning =
    sync.enabled ||
    sync.starting ||
    sync.busy;

// ===================================
// 実行中の古い同期処理を無効化
// ===================================

if(wasRunning)
{
    sync.generation++;
}

// ===================================
// 停止時に表示用の開始状態を解除
// ===================================

sync.checking = false;

// 開始準備処理が動いていない場合だけ解除
if(sync.activePrepareId === null)
{
    sync.starting = false;
}
    
    if(sync.timer !== null)
    {
        clearInterval(sync.timer);
        sync.timer = null;
    }

    sync.enabled = false;
// 同期担当ロックを解放
    releaseCloudAutoSyncTabLock();
    sync.generation++;
    sync.conflict = conflict;
// 手動停止・競合停止時は自動再開しない
clearCloudAutoSyncResume();
setCloudAutoSyncStatus(
    conflict
        ? "🔴 データの競合が発生しました。\n" +
          "手動で内容を確認してください。"
        : message,
    conflict ? "conflict" : "idle"
);
    console.warn(
        "[クラウド同期]",
        message
    );
}
// =======================================
// 初回同期で選択したデータを採用
// =======================================

async function applyCloudAutoSyncInitialChoice(
    initialResult,
    choice
)
{
    if(choice === "cancel")
    {
        return {
            status: "cancelled"
        };
    }

    if(
        choice !== "cloud" &&
        choice !== "local"
    )
    {
        throw new Error(
            "不正な選択結果です"
        );
    }

    // ===================================
    // 最終確認
    // ===================================

    const message =
        choice === "cloud"
            ? "クラウドのデータを使用します。\n\n" +
              "この端末の保存データはクラウドの内容で置き換えられます。\n" +
              "続行しますか？"
            : "この端末のデータを使用します。\n\n" +
              "クラウドの保存データは、この端末の内容で置き換えられます。\n" +
              "続行しますか？";
    if(!confirm(message))
    {
        return {
            status: "cancelled"
        };
    }
// ===================================
// 最終確認中にローカル競合が発生した場合
// ===================================

if(!canWriteLocalSave(false))
{
    return {
        status: "local-changed"
    };
}
// ===================================
// 最終確認中にクラウドが更新されたか確認
// ===================================

const latestCloud =
    await getCloudCharacterSave();

if(
    latestCloud.userId !==
    initialResult.userId
)
{
    throw new Error(
        "ログインアカウントが変更されました。"
    );
}

if(
    !latestCloud.saved ||
    Number(latestCloud.saved.revision) !==
        initialResult.revision
)
{
    return {
        status: "cloud-changed"
    };
}
    // ===================================
    // 選択時点のローカル内容
    // ===================================

    const initialSignature =
        getCloudSnapshotSignature(
            initialResult.localSnapshot
        );

    // ===================================
    // 通信前のローカル内容を確認
    // ===================================

    const beforeSnapshot =
        getCurrentCloudSnapshot();

    const beforeSignature =
        getCloudSnapshotSignature(
            beforeSnapshot
        );

    if(beforeSignature !== initialSignature)
    {
        return {
            status: "local-changed"
        };
    }

    // ===================================
    // クラウドの最新データを取得
    // ===================================

    const { userId, saved } =
        await getCloudCharacterSave();

    if(userId !== initialResult.userId)
    {
        throw new Error(
            "ログインアカウントが変更されました"
        );
    }

    if(!saved)
    {
        throw new Error(
            "クラウドに保存データがありません"
        );
    }

    const revision =
        Number(saved.revision);

    if(
        !Number.isSafeInteger(revision) ||
        revision < 1
    )
    {
        throw new Error(
            "クラウドの更新番号が不正です"
        );
    }

    // ===================================
    // 選択中にクラウドが変更された場合
    // ===================================

    if(revision !== initialResult.revision)
    {
        return {
            status: "cloud-changed"
        };
    }

    // ===================================
    // クラウドの保存形式を検証
    // ===================================

    const cloudData =
        saved.save_data;

    validateCharacterImportData(
        cloudData
    );

    // ===================================
    // 通信後のローカル内容を再確認
    // ===================================

    const latestSnapshot =
        getCurrentCloudSnapshot();

    const latestSignature =
        getCloudSnapshotSignature(
            latestSnapshot
        );

    if(latestSignature !== initialSignature)
    {
        return {
            status: "local-changed"
        };
    }

// ===================================
// クラウドのデータを使用
// Web Locks対応
// ===================================

if(choice === "cloud")
{
    // ===================================
    // 復元前に競合状態を確認
    // ===================================

    if(!canWriteLocalSave(false))
    {
        return {
            status: "local-changed"
        };
    }

// ===================================
// 復元直前のローカル編集内容を確認
// ===================================

const currentSnapshot =
    getCurrentCloudSnapshot();

const currentSignature =
    getCloudSnapshotSignature(
        currentSnapshot
    );

const initialSignature =
    getCloudSnapshotSignature(
        initialResult.localSnapshot
    );

if(currentSignature !== initialSignature)
{
    console.warn(
        "[クラウド同期]",
        "復元直前にローカルの編集内容が変更されました。"
    );

    return {
        status: "local-changed"
    };
}
    
// ===================================
// ロック取得後のローカル変更を確認
// ===================================

const expectedLocalSignature =
    getCloudSnapshotSignature(
        initialResult.localSnapshot
    );

try
{
await applyCloudDataToLocalStorageWithLock(
    cloudData,
    () =>
    {
        // ===================================
        // ローカル保存競合
        // ===================================

        if(localSaveConflictState.detected)
        {
            return "local-conflict";
        }

        // ===================================
        // ローカル編集内容の変更
        // ===================================

        const currentSignature =
            getCloudSnapshotSignature(
                getCurrentCloudSnapshot()
            );

        if(
            currentSignature !==
            expectedLocalSignature
        )
        {
            console.warn(
                "[クラウド同期]",
                "ローカル編集内容が変更されました。"
            );

            return "local-changed";
        }

        return true;
    }
);
}
catch(error)
{
    // ===================================
    // ローカル競合
    // ===================================

    if(
        error.code === "local-conflict" ||
        localSaveConflictState.detected
    )
    {
        return {
            status: "local-changed"
        };
    }

    // ===================================
    // ローカル編集内容の変更
    // ===================================

    const currentSignature =
        getCloudSnapshotSignature(
            getCurrentCloudSnapshot()
        );

    if(
        currentSignature !==
        expectedLocalSignature
    )
    {
        return {
            status: "local-changed"
        };
    }

    // ===================================
    // その他のエラー
    // ===================================

    throw error;
}
    
    // ===================================
    // 復元成功後に同期基準番号を更新
    // ===================================

    setCloudBaseRevision(
        userId,
        revision
    );

    // ===================================
    // 再読み込み後の自動再開を許可
    // ===================================

    saveCloudAutoSyncResume(
        userId
    );

    return {
        status: "downloaded",
        revision
    };
}
    // ===================================
    // この端末のデータを使用
    // ===================================

    const result =
        await saveCloudSnapshotWithRevision(
            userId,
            revision,
            latestSnapshot
        );

    if(result.status === "conflict")
    {
        return {
            status: "cloud-changed"
        };
    }

    // ===================================
    // 保存成功
    // ===================================

    setCloudBaseRevision(
        userId,
        result.revision
    );

    setCloudAutoSyncBase(
        userId,
        result.revision,
        latestSnapshot
    );

    return {
        status: "uploaded",
        revision: result.revision
    };
}
// =======================================
// 双方向同期用の初回クラウド保存
// =======================================

async function uploadInitialCloudAutoSyncData(
    initialResult
)
{
    // ===================================
    // 最終確認
    // ===================================

    if(
        !confirm(
            "クラウドに保存データがありません。\n\n" +
            "この端末のデータをクラウドへ初めて保存しますか？"
        )
    )
    {
        return {
            status: "cancelled"
        };
    }

    // ===================================
    // 確認時のローカル状態
    // ===================================

    const initialSignature =
        getCloudSnapshotSignature(
            initialResult.localSnapshot
        );

    const beforeSnapshot =
        getCurrentCloudSnapshot();

    const beforeSignature =
        getCloudSnapshotSignature(
            beforeSnapshot
        );

    if(beforeSignature !== initialSignature)
    {
        return {
            status: "local-changed"
        };
    }

    // ===================================
    // クラウドの最新状態を確認
    // ===================================

    const { userId, saved } =
        await getCloudCharacterSave();

    if(userId !== initialResult.userId)
    {
        throw new Error(
            "ログインアカウントが変更されました"
        );
    }

    // すでに保存されている場合は中止
    if(saved)
    {
        return {
            status: "cloud-changed"
        };
    }

    // ===================================
    // 通信後のローカル状態を再確認
    // ===================================

    const latestSnapshot =
        getCurrentCloudSnapshot();

    const latestSignature =
        getCloudSnapshotSignature(
            latestSnapshot
        );

    if(latestSignature !== initialSignature)
    {
        return {
            status: "local-changed"
        };
    }

    // ===================================
    // 初回保存データを生成
    // ===================================

    const saveData =
        createCloudSavePayload(
            latestSnapshot
        );

    validateCharacterImportData(
        saveData
    );

    // ===================================
    // 初回保存
    // ===================================

    const { data, error } =
        await cloudSupabase
            .from("character_saves")
            .insert({
                user_id: userId,
                save_data: saveData,
                revision: 1
            })
            .select("revision")
            .single();

    if(error)
    {
        throw error;
    }

    const revision =
        Number(data.revision);

    // ===================================
    // 同期基準を登録
    // ===================================

    setCloudBaseRevision(
        userId,
        revision
    );

    setCloudAutoSyncBase(
        userId,
        revision,
        latestSnapshot
    );

    return {
        status: "uploaded",
        revision
    };
}
// =======================================
// 双方向同期開始前の案内
// =======================================

async function handleCloudAutoSyncStart()
{
// ===================================
// ローカル保存競合中は同期を開始しない
// ===================================

if(localSaveConflictState.detected)
{
    setCloudAutoSyncStatus(
        "⚠ 別タブで保存データが変更されています。\n" +
        "ページを再読み込みしてから同期してください。",
        "conflict"
    );

    return;
}
    const sync = cloudAutoSyncState;

    if(sync.enabled || sync.starting || sync.busy)
    {
        return;
    }

// ===================================
// 確認開始時の世代番号
// ===================================

const checkGeneration =
    sync.generation;
    
// ===================================
// 初回データ確認を開始
// ===================================

const checkId = Symbol(
    "cloud-auto-sync-check"
);

sync.activeCheckId = checkId;
sync.checking = true;

setCloudAutoSyncStatus(
    "クラウドとこの端末のデータを確認しています...",
    "checking"
);
    
// ===================================
// クラウドとローカルを比較
// ===================================

let result;

try
{
    result =
        await checkCloudAutoSyncInitialState();
}
finally
{
    // ===================================
    // 現在の確認処理だけが状態を解除
    // ===================================

    if(sync.activeCheckId === checkId)
    {
        sync.activeCheckId = null;
        sync.checking = false;

        // ===================================
        // 確認終了後の表示更新
        // ===================================

        const statusElement =
            document.getElementById(
                "cloudAutoSyncStatus"
            );

        // 確認中の表示は次の処理へ引き継ぐ
        if(
            statusElement?.dataset.status !==
            "checking"
        )
        {
            setCloudAutoSyncStatus(
                statusElement?.textContent ?? "",
                statusElement?.dataset.status ?? "idle"
            );
        }
    }
}

// ===================================
// 確認中に停止・再開始された場合は中止
// ===================================

if(
    sync.generation !== checkGeneration ||
    sync.activeCheckId !== null
)
{
    console.log(
        "[クラウド同期]",
        "古い初回確認処理を中止しました。"
    );

    return;
}
    
    // ===================================
    // 一致している場合
    // ===================================

    if(result.status === "same")
    {
        // 同期基準番号を登録
        setCloudBaseRevision(
            result.userId,
            result.revision
        );

        // 既存の開始処理を使用
        await startCloudAutoSync();

        return;
    }

// ===================================
// クラウドとローカルが異なる場合
// ===================================

if(result.status === "different")
{
    const choice =
        await showCloudSyncChoiceDialog();
// ===================================
// 選択中に同期状態が変更された場合
// ===================================

if(sync.generation !== checkGeneration)
{
    console.warn(
        "[クラウド同期]",
        "データ選択中に同期状態が変更されました。"
    );

    return;
}
// ===================================
// 選択中にローカル保存競合が発生した場合
// ===================================

if(localSaveConflictState.detected)
{
    setCloudAutoSyncStatus(
        "⚠ データ選択中に別タブで保存内容が変更されました。\n" +
        "ページを再読み込みしてから操作してください。",
        "conflict"
    );

    return;
}    
    if(choice === "cancel")
    {
        setCloudAutoSyncStatus(
            "同期開始をキャンセルしました。",
            "idle"
        );

        return;
    }

    try
    {
        const applied =
            await applyCloudAutoSyncInitialChoice(
                result,
                choice
            );

        // ===================================
        // クラウドから復元した場合
        // ===================================

if(applied.status === "downloaded")
{
    // ===================================
    // 再読み込みまで準備中表示を維持
    // ===================================

    sync.checking = true;

    setCloudAutoSyncStatus(
        "クラウドのデータを復元しました。\n" +
        "ページを再読み込みします。",
        "checking"
    );

    window.location.reload();

    return;
}
        // ===================================
        // クラウドへ保存した場合
        // ===================================

        if(applied.status === "uploaded")
        {
            await startCloudAutoSync();

            return;
        }

        // ===================================
        // データが変更された場合
        // ===================================

        if(
            applied.status === "local-changed" ||
            applied.status === "cloud-changed"
        )
        {
            setCloudAutoSyncStatus(
                "確認中に保存データが変更されました。\n" +
                "内容を確認してから、もう一度操作してください。",
                "error"
            );

            return;
        }

        // ===================================
        // キャンセル
        // ===================================

        setCloudAutoSyncStatus(
            "同期開始をキャンセルしました。",
            "idle"
        );
    }
catch(error)
{
    // ===================================
    // ローカル編集内容の変更
    // ===================================

    if(error.code === "local-changed")
    {
        setCloudAutoSyncStatus(
            "確認中にこの端末のデータが変更されました。\n" +
            "内容を確認してから、もう一度操作してください。",
            "idle"
        );

        return;
    }

    // ===================================
    // ローカル保存競合
    // ===================================

    if(error.code === "local-conflict")
    {
        setCloudAutoSyncStatus(
            "⚠ 別タブで保存データが変更されました。\n" +
            "ページを再読み込みしてから操作してください。",
            "conflict"
        );

        return;
    }

    // ===================================
    // キャンセル
    // ===================================

    if(error.code === "cancelled")
    {
        setCloudAutoSyncStatus(
            "同期開始をキャンセルしました。",
            "idle"
        );

        return;
    }
// ===================================
// ロールバック失敗
// ===================================

if(error.code === "rollback-failed")
{
    characterAutoSaveReady = false;

    setCloudAutoSyncStatus(
        "⚠ 保存データの復旧に失敗しました。\n" +
        "自動保存を停止しています。\n" +
        "JSONバックアップを確認してください。",
        "error"
    );

    return;
}

// ===================================
// Web Locks関連のエラー
// ===================================

if(
    error.code === "unsupported" ||
    error.code === "lock-failed"
)
{
    setCloudAutoSyncStatus(
        "⚠ 安全な復元処理を利用できません。\n" +
        "ブラウザーの状態を確認してください。",
        "error"
    );

    return;
}
    // ===================================
    // その他のエラー
    // ===================================

    console.error(
        "初回同期のデータ採用失敗:",
        error
    );

    setCloudAutoSyncStatus(
        "同期開始に失敗しました。\n" +
        error.message,
        "error"
    );
}
    return;
}

// ===================================
// クラウドに保存データがない場合
// ===================================

if(result.status === "cloud-empty")
{
    try
    {
        const uploaded =
            await uploadInitialCloudAutoSyncData(
                result
            );

        // ===================================
        // 初回保存成功
        // ===================================

        if(uploaded.status === "uploaded")
        {
            await startCloudAutoSync();

            return;
        }

        // ===================================
        // キャンセル
        // ===================================

        if(uploaded.status === "cancelled")
        {
            setCloudAutoSyncStatus(
                "初回クラウド保存をキャンセルしました。",
                "idle"
            );

            return;
        }

        // ===================================
        // データが変更された場合
        // ===================================

        setCloudAutoSyncStatus(
            "保存データの状態が変更されました。\n" +
            "もう一度操作してください。",
            "error"
        );
    }
    catch(error)
    {
        console.error(
            "初回クラウド保存失敗:",
            error
        );

        setCloudAutoSyncStatus(
            "初回クラウド保存に失敗しました。\n" +
            error.message,
            "error"
        );
    }

    return;
}

    // ===================================
    // 通信中のローカル変更
    // ===================================

    if(result.status === "local-changed")
    {
        setCloudAutoSyncStatus(
            "確認中にこの端末のデータが変更されました。\n" +
            "もう一度操作してください。",
            "idle"
        );

        return;
    }

    // ===================================
    // エラー
    // ===================================

    setCloudAutoSyncStatus(
        "同期開始前の確認に失敗しました。\n" +
        (result.message ?? ""),
        "error"
    );
}
// =======================================
// 双方向同期のタブ間ロック取得
// =======================================

async function acquireCloudAutoSyncTabLock()
{
    const sync = cloudAutoSyncState;

    if(sync.ownsTabLock)
    {
        return true;
    }

    if(sync.acquiringTabLock)
    {
        return false;
    }

    if(!navigator.locks)
    {
        throw new Error(
            "このブラウザは複数タブ同期の制御に対応していません"
        );
    }

    sync.acquiringTabLock = true;

    let resolveAcquired;

    const acquiredPromise =
        new Promise(resolve =>
        {
            resolveAcquired = resolve;
        });

    try
    {
        navigator.locks.request(
            "character-cloud-auto-sync",
            {
                mode: "exclusive",
                ifAvailable: true
            },
            async lock =>
            {
                if(!lock)
                {
                    resolveAcquired(false);
                    return;
                }

                sync.ownsTabLock = true;

                let release;

                const holdPromise =
                    new Promise(resolve =>
                    {
                        release = resolve;
                    });

                sync.releaseTabLock = release;

                resolveAcquired(true);

                // ロックを保持
                await holdPromise;

                sync.ownsTabLock = false;
                sync.releaseTabLock = null;
            }
        ).catch(error =>
        {
            console.error(
                "同期タブロック取得失敗:",
                error
            );

            resolveAcquired(false);
        });

        return await acquiredPromise;
    }
    finally
    {
        sync.acquiringTabLock = false;
    }
}
// =======================================
// 双方向同期のタブ間ロック解放
// =======================================

function releaseCloudAutoSyncTabLock()
{
    const sync = cloudAutoSyncState;

    if(sync.releaseTabLock)
    {
        sync.releaseTabLock();
        sync.releaseTabLock = null;
    }

    sync.ownsTabLock = false;
}

// =======================================
// 双方向自動同期を開始
// =======================================

async function startCloudAutoSync()
{
// ===================================
// 保存復旧中はクラウド自動処理を開始しない
// ===================================

if(!canResumeCloudSyncAfterRecovery())
{
    console.warn(
        "[クラウド同期]",
        "保存復旧または保存競合が未解決のため、" +
        "開始を中止しました。"
    );

    return;
}
    const sync = cloudAutoSyncState;

    if(sync.enabled || sync.starting)
    {
        return;
    }
    // ===================================
    // 未処理の復旧情報がある場合は開始禁止
    // ===================================

    if(!canWriteWithoutPendingRecovery())
    {
        characterAutoSaveReady = false;

        clearCloudAutoSyncResume();

        setCloudAutoSyncStatus(
            "⚠ 未処理の保存復旧情報があります。\n" +
            "保存データを保護するため、自動同期を開始できません。\n" +
            "復旧情報を確認してください。",
            "error"
        );

        return;
    }
// ===================================
// 開始処理の世代番号を記録
// ===================================

const startGeneration = sync.generation;
// ===================================
// 同期担当タブのロックを取得
// ===================================

let lockAcquired = false;

try
{
    lockAcquired =
        await acquireCloudAutoSyncTabLock();
}
catch(error)
{
    setCloudAutoSyncStatus(
        error.message,
        "error"
    );

    return;
}

if(!lockAcquired)
{
    setCloudAutoSyncStatus(
        "別のタブで自動同期が動作しています。\n" +
        "このタブでは開始できません。",
        "idle"
    );

    return;
}
    // ===================================
    // 既存の自動同期との併用禁止
    // ===================================

    if(
        cloudAutoUploadState.enabled ||
        cloudAutoUploadState.starting ||
        cloudAutoUploadState.busy ||
        cloudAutoDownloadState.enabled ||
        cloudAutoDownloadState.starting ||
        cloudAutoDownloadState.busy
    )
    {
        setCloudAutoSyncStatus(
            "先に自動アップロード・自動ダウンロードをOFFにしてください。"
        );

        return;
    }

    setCloudAutoSyncStatus(
        "クラウド自動同期の開始準備中..."
    );

    // ===================================
    // 同期基準を確認
    // ===================================

    const ready =
        await prepareCloudAutoSync();

    if(!ready)
    {
        setCloudAutoSyncStatus(
            "開始できませんでした。\n" +
            "クラウドとの一致状態と同期基準を確認してください。"
        );
releaseCloudAutoSyncTabLock();
        return;
    }
// ===================================
// 開始準備中に停止された場合
// ===================================

if(sync.generation !== startGeneration)
{
    console.log(
        "[クラウド同期]",
        "開始準備中に停止されたため、開始を中止しました。"
    );

    releaseCloudAutoSyncTabLock();

    return;
}

// ===================================
// 開始直前の状態確認
// ===================================

if(
    sync.generation !== startGeneration ||
    localSaveConflictState.detected
)
{
    releaseCloudAutoSyncTabLock();

    return;
}
// ===================================
// 開始準備中に復旧情報が作成されていないか確認
// ===================================

if(!canWriteWithoutPendingRecovery())
{
    characterAutoSaveReady = false;

    clearCloudAutoSyncResume();

    releaseCloudAutoSyncTabLock();

    setCloudAutoSyncStatus(
        "⚠ 同期開始準備中に未処理の復旧情報を検出しました。\n" +
        "自動同期の開始を中止しました。",
        "error"
    );

    return;
}
    // ===================================
    // 自動同期を有効化
    // ===================================

    sync.enabled = true;
    sync.conflict = false;
// 再読み込み後の自動再開を許可
saveCloudAutoSyncResume(
    sync.userId
);
    sync.timer = setInterval(
        () =>
        {
            if(!document.hidden)
            {
                processCloudAutoSync();
            }
        },
        10000
    );

setCloudAutoSyncStatus(
    "🟢 クラウドと同期済み\n" +
    `更新番号：${sync.baseRevision}`,
    "success"
);
}
// =======================================
// ページ再読み込み後の双方向同期再開
// =======================================

async function resumeCloudAutoSync()
{
// ===================================
// 保存復旧が未完了なら自動同期を再開しない
// ===================================

if(!canResumeCloudSyncAfterRecovery())
{
    console.warn(
        "[クラウド同期]",
        "保存復旧または保存競合が未解決のため、" +
        "自動再開を中止しました。"
    );

    return;
}
    const resume =
        getCloudAutoSyncResume();
    // ===================================
    // 復旧情報が残っている場合は自動再開禁止
    // ===================================

    if(!canWriteWithoutPendingRecovery())
    {
        characterAutoSaveReady = false;

        clearCloudAutoSyncResume();

        setCloudAutoSyncStatus(
            "⚠ 未処理の保存復旧情報があります。\n" +
            "安全のため、自動同期の再開を中止しました。",
            "error"
        );

        return;
    }
    if(!resume?.userId)
    {
        return;
    }

    // ログインユーザーを確認
    const { data, error } =
        await cloudSupabase.auth.getUser();

    if(
        error ||
        data?.user?.id !== resume.userId
    )
    {
        clearCloudAutoSyncResume();

        setCloudAutoSyncStatus(
            "ログイン状態が変わったため、自動同期を再開しませんでした。"
        );

        return;
    }

    // 既存の開始処理を利用
    await startCloudAutoSync();

    if(!cloudAutoSyncState.enabled)
    {
        clearCloudAutoSyncResume();

        setCloudAutoSyncStatus(
            "同期基準または保存内容が一致しないため、自動同期を再開しませんでした。"
        );
    }
}

// =======================================
// 双方向自動同期の実行
// =======================================

async function processCloudAutoSync()
{
// ===================================
// 未処理の復旧情報がある場合は同期停止
// ===================================

if(!canWriteWithoutPendingRecovery())
{
    stopCloudAutoSync(
        "未処理の保存復旧情報があるため、自動同期を停止しました。",
        true
    );

    characterAutoSaveReady = false;

    return;
}
    
// ===================================
// ローカル保存競合中は同期を実行しない
// ===================================

if(localSaveConflictState.detected)
{
    stopCloudAutoSync(
        "ローカル保存競合を検出したため同期を停止しました。",
        true
    );

    return {
        status: "local-conflict"
    };
}
    const sync = cloudAutoSyncState;

    // ===================================
    // 実行条件
    // ===================================

    if(
        sync.busy ||
        sync.starting ||
        !characterAutoSaveReady
    )
    {
        return {
            status: "skipped"
        };
    }

    // ===================================
    // 同期基準の確認
    // ===================================

    if(
        !sync.userId ||
        sync.baseRevision === null ||
        sync.baseSignature === null
    )
    {
        return {
            status: "uninitialized"
        };
    }

    // ===================================
    // 既存の自動同期との重複を防止
    // ===================================

    if(
        cloudAutoUploadState.enabled ||
        cloudAutoUploadState.busy ||
        cloudAutoDownloadState.enabled ||
        cloudAutoDownloadState.busy
    )
    {
        stopCloudAutoSync(
            "既存の自動アップロード・ダウンロードが動作しています。"
        );

        return {
            status: "stopped"
        };
    }

// ===================================
// 今回の同期処理を識別
// ===================================

const processId = Symbol(
    "cloud-auto-sync-process"
);

sync.activeProcessId = processId;
sync.busy = true;

// この同期処理の実行世代を記録
const generation = sync.generation;

// 手動テスト時はenabled=falseでも実行可能
const wasEnabled = sync.enabled;
setCloudAutoSyncStatus(
    "🔄 同期状態を確認しています...",
    "checking"
);
    try
    {
        // ===================================
        // クラウドの更新番号を取得
        // ===================================

        const { userId, saved } =
            await getCloudCharacterSave();
        // 通信中にOFFになった場合は中止
if(
    sync.generation !== generation ||
    (wasEnabled && !sync.enabled)
)
{
    return {
        status: "cancelled"
    };
}

        if(userId !== sync.userId)
        {
            throw new Error(
                "ログインアカウントが変更されました"
            );
        }

        if(!saved)
        {
            throw new Error(
                "クラウドに保存データがありません"
            );
        }

        const revision =
            Number(saved.revision);

        if(
            !Number.isSafeInteger(revision) ||
            revision < 1
        )
        {
            throw new Error(
                "クラウドの更新番号が不正です"
            );
        }

        // ===================================
        // 同期方向を判定
        // ===================================

        const direction =
            getCloudAutoSyncDirection(
                revision
            );

        showCloudAutoSyncDirection(
            direction
        );

        // ===================================
        // 変更なし
        // ===================================

if(direction === "none")
{
setCloudAutoSyncStatus(
    "🟢 クラウドと同期済み\n" +
    `更新番号：${sync.baseRevision}`,
    "success"
);

    return {
        status: "none"
    };
}

        // ===================================
        // 競合
        // ===================================

        if(direction === "conflict")
        {
            stopCloudAutoSync(
                "ローカルとクラウドの両方に変更があります。",
                true
            );

            return {
                status: "conflict"
            };
        }

        // ===================================
        // 未初期化
        // ===================================

        if(direction === "uninitialized")
        {
            return {
                status: "uninitialized"
            };
        }

        // ===================================
        // アップロード
        // ===================================

        if(direction === "upload")
        {
setCloudAutoSyncStatus(
    "🟡 クラウドへ保存しています...",
    "uploading"
);
if(
    sync.generation !== generation ||
    (wasEnabled && !sync.enabled)
)
{
    return {
        status: "cancelled"
    };
}

// ===================================
// クラウド送信直前の復旧情報チェック
// ===================================

if(!canWriteWithoutPendingRecovery())
{
    characterAutoSaveReady = false;

    stopCloudAutoSync(
        "未処理の保存復旧情報があるため、クラウド送信を停止しました。",
        true
    );

    return {
        status: "pending-recovery"
    };
}

// ===================================
// 保存復旧・競合状態を再確認
// ===================================

if(!canContinueCloudSyncAfterRecovery())
{
    updateCloudRecoveryStoppedStatus();

    return {
        status: "recovery-stopped"
    };
}
            
// ===================================
// クラウドへアップロード
// ===================================

const result =
    await uploadCloudAutoSyncSnapshot();
if(result.status === "cancelled")
{
    return result;
}
            if(result.status === "conflict")
            {
                stopCloudAutoSync(
                    "アップロード中に競合が発生しました。",
                    true
                );
            }
if(result.status === "saved")
{
    setCloudAutoSyncStatus(
        "🟢 クラウドと同期済み\n" +
        `更新番号：${result.revision}`,
        "success"
    );
}
            return result;
        }

        // ===================================
        // ダウンロード
        // ===================================

        if(direction === "download")
        {
setCloudAutoSyncStatus(
    "🔵 クラウドから更新しています...",
    "downloading"
);
if(
    sync.generation !== generation ||
    (wasEnabled && !sync.enabled)
)
{
    return {
        status: "cancelled"
    };
}
// ===================================
// 保存復旧・競合状態を再確認
// ===================================

if(!canContinueCloudSyncAfterRecovery())
{
    updateCloudRecoveryStoppedStatus();

    return {
        status: "recovery-stopped"
    };
}
            
const result =
    await downloadCloudAutoSyncSnapshot();
if(result.status === "cancelled")
{
    return result;
}
            if(result.status === "downloaded")
            {
                console.log(
                    "[クラウド同期] ダウンロード完了。ページを再読み込みします。"
                );

                window.location.reload();
            }

            return result;
        }

        return {
            status: "unknown"
        };
    }
catch(error)
{
    // ===================================
    // 同期処理が停止・再開始された場合
    // ===================================

    if(
        error.code === "cancelled" ||
        sync.generation !== generation ||
        (wasEnabled && !sync.enabled &&
         !localSaveConflictState.detected)
    )
    {
        return {
            status: "cancelled"
        };
    }

// ===================================
// ローカル保存競合
// ===================================

if(
    error.code === "local-conflict" ||
    localSaveConflictState.detected
)
{
    console.warn(
        "[クラウド同期] ローカル保存競合:",
        error
    );

    handleSaveRecoveryError(
        "local-conflict"
    );

    const message =
        "⚠ 別タブで保存データが変更されました。\n" +
        "自動保存と自動同期を停止しました。\n" +
        "内容を確認してから再読み込みしてください。";

    setCloudAutoSyncStatus(
        message,
        "error"
    );

    return {
        status: "local-conflict"
    };
}
if(error.code === "pending-recovery")
{
    // ===================================
    // 共通の保存・同期停止処理
    // ===================================

    handleSaveRecoveryError(
        "pending-recovery"
    );

    // ===================================
    // エラーメッセージ
    // ===================================

    const message =
        "⚠ 未処理の保存復旧情報を検出しました。\n" +
        "保存データを保護するため、自動同期を停止しました。\n" +
        "復旧情報を確認してください。";

    setCloudAutoSyncStatus(
        message,
        "error"
    );

    return {
        status: "pending-recovery"
    };
}
// ===================================
// 復旧情報の作成・削除失敗
// ===================================

if(
    error.code === "recovery-prepare-failed" ||
    error.code === "recovery-cleanup-failed"
)
{
    handleSaveRecoveryError(
        error.code
    );

    const message =
        getSaveRecoveryErrorMessage(error);

    setCloudAutoSyncStatus(
        message,
        "error"
    );

    return {
        status: error.code,
        recoveryMayRemain:
            error.recoveryMayRemain ?? null
    };
}
// ===================================
// ローカル編集内容の変更
// ===================================

if(error.code === "local-changed")
{
    stopCloudAutoSync(
        "ローカルの編集内容が変更されたため同期を停止しました。"
    );

    setCloudAutoSyncStatus(
        "ローカルの編集内容が変更されました。\n" +
        "内容を確認してから再度同期してください。",
        "idle"
    );

    return {
        status: "local-changed"
    };
}

// ===================================
// Web Locks非対応
// ===================================

if(error.code === "unsupported")
{
    stopCloudAutoSync(
        "Web Locksが利用できないため同期を停止しました。"
    );

    setCloudAutoSyncStatus(
        "⚠ このブラウザーでは安全な復元処理を利用できません。",
        "error"
    );

    return {
        status: "unsupported"
    };
}

// ===================================
// ロールバック失敗
// ===================================

if(error.code === "rollback-failed")
{
    handleSaveRecoveryError(
        "rollback-failed"
    );

    const message =
        "⚠ 保存データの復旧に失敗しました。\n" +
        "自動保存と自動同期を停止しました。\n" +
        "JSONバックアップを確認してください。";

    setCloudAutoSyncStatus(
        message,
        "error"
    );

    return {
        status: "rollback-failed"
    };
}

// ===================================
// Web Locks処理失敗
// ===================================

if(error.code === "lock-failed")
{
    stopCloudAutoSync(
        "Web Locksの処理に失敗しました。"
    );

    setCloudAutoSyncStatus(
        "⚠ 安全な保存処理に失敗しました。\n" +
        "保存内容を確認してください。",
        "error"
    );

    return {
        status: "lock-failed"
    };
}
    // ===================================
    // その他の保存・通信エラー
    // ===================================

    console.error(
        "[クラウド同期] 実行失敗:",
        error
    );

    const message =
        error.code === "write-failed"
            ? "⚠ クラウドデータの復元に失敗しました。\n" +
              "ローカル保存データを確認してください。"
            : "⚠ クラウド同期に失敗しました。\n" +
              error.message;

    stopCloudAutoSync(message);

    setCloudAutoSyncStatus(
        message,
        "error"
    );

    return {
        status: "error",
        code: error.code ?? "unknown",
        message: error.message
    };
}
finally
{
    // ===================================
    // 古い同期処理なら状態を変更しない
    // ===================================

    if(sync.activeProcessId === processId)
    {
        sync.activeProcessId = null;
        sync.busy = false;

        // ===================================
        // 現在の表示内容と状態を取得
        // ===================================

        const statusElement =
            document.getElementById(
                "cloudAutoSyncStatus"
            );

        const currentMessage =
            statusElement?.textContent ?? "";

        const currentType =
            statusElement?.dataset.status ?? "idle";

        // ===================================
        // 表示状態を維持してボタン更新
        // ===================================

        setCloudAutoSyncStatus(
            currentMessage,
            currentType
        );
    }
}

}
// =======================================
// 更新番号付きクラウド保存の共通処理
// =======================================

async function saveCloudSnapshotWithRevision(
    userId,
    expectedRevision,
    snapshot
)
{
    if(
        !userId ||
        !Number.isSafeInteger(expectedRevision) ||
        expectedRevision < 1
    )
    {
        throw new Error(
            "クラウド保存の基準情報が不正です"
        );
    }

    // ログイン状態を確認
    const { data: authData, error: authError } =
        await cloudSupabase.auth.getUser();

    if(
        authError ||
        authData?.user?.id !== userId
    )
    {
        throw new Error(
            "ログイン状態が変更されました"
        );
    }

    // 保存データを生成
    const saveData =
        createCloudSavePayload(snapshot);

    validateCharacterImportData(saveData);

    // 更新番号を条件に保存
    const { data: newRevision, error } =
        await cloudSupabase.rpc(
            "update_character_saves_if_revision",
            {
                p_expected_revision:
                    expectedRevision,

                p_save_data:
                    saveData
            }
        );

    if(error)
    {
        throw error;
    }

    // 競合
    if(newRevision === null)
    {
        return {
            status: "conflict"
        };
    }

    const revision = Number(newRevision);

    if(
        !Number.isSafeInteger(revision) ||
        revision <= expectedRevision
    )
    {
        throw new Error(
            "クラウド保存後の更新番号が不正です"
        );
    }

    return {
        status: "saved",
        revision
    };
}
// =======================================
// クラウド自動アップロード
// =======================================

async function processCloudAutoUpload()
{
    const auto =
        cloudAutoUploadState;
    // ===================================
    // 復旧情報がある場合はアップロード停止
    // ===================================

    if(!canWriteWithoutPendingRecovery())
    {
        characterAutoSaveReady = false;

        stopCloudAutoUpload(
            "⚠ 未処理の保存復旧情報を検出しました。\n" +
            "自動アップロードを停止しました。"
        );

        return;
    }
    // ===================================
    // 実行条件を確認
    // ===================================

    if(
        !auto.enabled ||
        auto.busy ||
        auto.starting ||
        document.hidden ||
        !characterAutoSaveReady
    )
    {
        return;
    }

    let signature;
    let snapshot;

    try
    {
        snapshot =
            getCurrentCloudSnapshot();

        signature =
            getCloudSnapshotSignature(
                snapshot
            );
    }
    catch(error)
    {
        console.error(error);

        stopCloudAutoUpload(
            "保存データの取得に失敗しました。"
        );

        return;
    }

    // ===================================
    // 変更がない場合
    // ===================================

    if(
        signature ===
        auto.lastUploadedSignature
    )
    {
        auto.pendingSignature = null;
        auto.pendingSince = 0;

        return;
    }

    // ===================================
    // 新しい変更を検出
    // ===================================

    if(
        signature !==
        auto.pendingSignature
    )
    {
        auto.pendingSignature = signature;
        auto.pendingSince = Date.now();

        setCloudAutoUploadStatus(
            "変更を検出しました。自動保存の準備中..."
        );

        return;
    }

    // ===================================
    // 変更が落ち着くまで待つ
    // ===================================

    if(
        Date.now() - auto.pendingSince < 2000
    )
    {
        return;
    }

    // ===================================
    // アップロード開始
    // ===================================

    auto.busy = true;

    setCloudAutoUploadStatus(
        "クラウドへ自動保存中..."
    );

    try
    {
        const userId = auto.userId;

        // 現在の同期基準番号
        const baseRevision =
            getCloudBaseRevision(userId);

        if(baseRevision === null)
        {
            throw new Error(
                "同期基準番号がありません"
            );
        }
// ===================================
// クラウド送信直前の最終確認
// ===================================

if(!canWriteWithoutPendingRecovery())
{
    characterAutoSaveReady = false;

    stopCloudAutoUpload(
        "⚠ クラウド送信直前に未処理の復旧情報を検出しました。"
    );

    return;
}
// ===================================
// 共通の更新番号付き保存処理
// ===================================

const result =
    await saveCloudSnapshotWithRevision(
        userId,
        baseRevision,
        snapshot
    );

// ===================================
// 競合検出
// ===================================

if(result.status === "conflict")
{
    stopCloudAutoUpload(
        "⚠ 競合を検出しました。\n" +
        "別端末でクラウドデータが更新されています。\n" +
        "自動アップロードを停止しました。"
    );

    return;
}

// ===================================
// 更新成功
// ===================================

const revision = result.revision;

setCloudBaseRevision(
    userId,
    revision
);
        // 今回送信した内容を記録
        auto.lastUploadedSignature =
            signature;

        auto.pendingSignature = null;
        auto.pendingSince = 0;

        setCloudAutoUploadStatus(
            "☁ 自動保存済み\n" +
            `更新番号：${revision}`
        );
    }
    catch(error)
    {
        console.error(
            "クラウド自動保存失敗:",
            error
        );

        stopCloudAutoUpload(
            "⚠ 自動保存に失敗しました。\n" +
            error.message +
            "\nローカルデータは保持されています。"
        );
    }
    finally
    {
        auto.busy = false;
    }
}
// =======================================
// 自動アップロード開始
// =======================================

async function startCloudAutoUpload()
{
// ===================================
// 保存復旧中はクラウド自動処理を開始しない
// ===================================

if(isSaveRecoveryStopped())
{
    console.warn(
        "[クラウド同期]",
        "保存復旧の停止状態により開始を中止しました。"
    );

    return;
}
    const auto =
        cloudAutoUploadState;
    // ===================================
    // 未処理の復旧情報がある場合は開始禁止
    // ===================================

    if(!canWriteWithoutPendingRecovery())
    {
        characterAutoSaveReady = false;

        stopCloudAutoUpload(
            "⚠ 未処理の保存復旧情報があります。\n" +
            "自動アップロードを開始できません。"
        );

        return;
    }
    if(auto.enabled || auto.starting)
    {
        return;
    }

    auto.starting = true;

    setCloudAutoUploadStatus(
        "自動アップロードの開始準備中..."
    );

    try
    {
        // ===================================
        // クラウドデータを取得
        // ===================================

        const { userId, saved } =
            await getCloudCharacterSave();

        if(!saved)
        {
            throw new Error(
                "クラウドに保存データがありません"
            );
        }

        validateCharacterImportData(
            saved.save_data
        );

        // ===================================
        // 同期基準番号を確認
        // ===================================

        const baseRevision =
            getCloudBaseRevision(userId);

        if(baseRevision === null)
        {
            throw new Error(
                "先に同期基準を登録してください"
            );
        }

        if(
            baseRevision !==
            Number(saved.revision)
        )
        {
            throw new Error(
                "クラウドの更新番号が変わっています。\n" +
                "先にデータを比較してください。"
            );
        }

        // ===================================
        // ローカルデータと比較
        // ===================================

        const snapshot =
            getCurrentCloudSnapshot();

        const cloudSnapshot = {
            slots:
                saved.save_data.slots,

            draft: {
                currentSaveSlot:
                    saved.save_data.draft.currentSaveSlot,

                data:
                    saved.save_data.draft.data
            }
        };

// ===================================
// 共通の比較処理を使用
// ===================================

if(
    !isSameCloudSnapshot(
        snapshot,
        cloudSnapshot
    )
)
{
    throw new Error(
        "ローカルとクラウドの内容が異なります。\n" +
        "先に内容を確認・同期してください。"
    );
}
        // ===================================
        // 自動アップロードを有効化
        // ===================================

        auto.userId = userId;

        auto.lastUploadedSignature =
            getCloudSnapshotSignature(
                snapshot
            );

        auto.pendingSignature = null;
        auto.pendingSince = 0;

        auto.enabled = true;

        auto.timer = setInterval(
            processCloudAutoUpload,
            1000
        );

        setCloudAutoUploadStatus(
            "☁ 自動アップロード有効\n" +
            `同期基準番号：${baseRevision}`
        );
    }
    catch(error)
    {
        console.error(
            "自動アップロード開始失敗:",
            error
        );

        stopCloudAutoUpload(
            "自動アップロードを開始できません。\n" +
            error.message
        );
    }
    finally
    {
        auto.starting = false;

        setCloudAutoUploadStatus(
            document.getElementById(
                "cloudAutoUploadStatus"
            )?.textContent ?? ""
        );
    }
}
// =======================================
// 保存復旧エラーの処理方針
// =======================================

function getSaveRecoveryErrorPolicy(code)
{
    switch(code)
    {
        case "pending-recovery":
        case "recovery-cleanup-failed":
        case "rollback-failed":
            return {
                blockWrite: true,
                stopAutoSave: true,
                stopCloudSync: true,
                preserveRecovery: true
            };

        case "recovery-prepare-failed":
            return {
                blockWrite: true,
                stopAutoSave: true,
                stopCloudSync: true,
                preserveRecovery: true
            };

        case "local-conflict":
            return {
                blockWrite: true,
                stopAutoSave: true,
                stopCloudSync: true,
                preserveRecovery: true
            };

        default:
            return {
                blockWrite: false,
                stopAutoSave: false,
                stopCloudSync: false,
                preserveRecovery: true
            };
    }
}
// =======================================
// 保存復旧エラー発生時の共通停止処理
// =======================================

function handleSaveRecoveryError(code)
{
    const policy =
        getSaveRecoveryErrorPolicy(code);

    if(policy.stopAutoSave)
    {
        characterAutoSaveReady = false;
    }

    if(policy.stopCloudSync)
    {
        stopCloudAutoSync(
            "保存復旧エラーを検出したため、自動同期を停止しました。",
            true
        );
    }

    return policy;
}
// =======================================
// 保存復旧エラーの表示メッセージ
// =======================================

function getSaveRecoveryErrorMessage(error)
{
    if(error.code === "recovery-prepare-failed")
    {
        if(error.recoveryMayRemain === false)
        {
            return (
                "⚠ 保存復旧情報を作成できませんでした。\n" +
                "確認時点では復旧情報は残っていません。\n" +
                "自動保存と自動同期を停止しました。\n" +
                "保存領域の状態を確認してください。"
            );
        }

        return (
            "⚠ 保存復旧情報を作成できませんでした。\n" +
            "復旧情報が残っている可能性があります。\n" +
            "自動保存と自動同期を停止しました。\n" +
            "復旧情報を確認してください。"
        );
    }

    if(error.code === "recovery-cleanup-failed")
    {
        return (
            "⚠ 保存復旧情報の削除に失敗しました。\n" +
            "自動保存と自動同期を停止しました。\n" +
            "復旧情報を確認してください。"
        );
    }

    return (
        "⚠ 保存復旧処理でエラーが発生しました。\n" +
        error.message
    );
}
// =======================================
// 保存復旧エラーメッセージのテスト
// =======================================

function testSaveRecoveryErrorMessages()
{
    const cases = [
        {
            name: "prepare-no-recovery",
            error: {
                code: "recovery-prepare-failed",
                recoveryMayRemain: false
            },
            expected: "残っていません"
        },
        {
            name: "prepare-may-remain",
            error: {
                code: "recovery-prepare-failed",
                recoveryMayRemain: true
            },
            expected: "残っている可能性"
        },
        {
            name: "cleanup-failed",
            error: {
                code: "recovery-cleanup-failed"
            },
            expected: "削除に失敗"
        }
    ];

    const results = cases.map(
        test =>
        {
            const message =
                getSaveRecoveryErrorMessage(
                    test.error
                );

            return {
                test: test.name,
                success:
                    message.includes(
                        test.expected
                    )
            };
        }
    );

    console.table(results);

    return results;
}
// =======================================
// 保存復旧エラー方針テスト
// =======================================

function testSaveRecoveryErrorPolicies()
{
    const codes = [
        "pending-recovery",
        "recovery-prepare-failed",
        "recovery-cleanup-failed",
        "rollback-failed",
        "local-conflict"
    ];

    const results = codes.map(
        code =>
        {
            const policy =
                getSaveRecoveryErrorPolicy(code);

            return {
                code,

                success:
                    policy.blockWrite === true &&
                    policy.stopAutoSave === true &&
                    policy.stopCloudSync === true &&
                    policy.preserveRecovery === true
            };
        }
    );

    console.table(results);

    return results;
}

// =======================================
// クラウド復元エラーの分類
// =======================================

function createCloudRestoreError(
    code,
    message
)
{
    const error = new Error(message);

    error.code = code;

    return error;
}
// =======================================
// Web Locks対応クラウド復元
// =======================================

async function applyCloudDataToLocalStorageWithLock(
    cloudData,
    canProceed = () => true
)
{
    // Web Locks非対応なら復元しない
    if(!isLocalSaveWebLocksAvailable())
    {
        throw new Error(
            "Web Locksが利用できないため復元できません。"
        );
    }

    // 復元データを検証
    validateCharacterImportData(cloudData);

    // 自動保存の状態を退避
    const previousAutoSaveReady =
        characterAutoSaveReady;

    // 復元中は自動保存を停止
    characterAutoSaveReady = false;

try
{
    // ===================================
    // 書き込み失敗理由を受け取る
    // ===================================

let failureReason = null;
let failureDetails = null;

const success =
    await writeCharacterImportWithLock(
        cloudData,
        canProceed,
        (reason, details) =>
        {
            failureReason = reason;
            failureDetails = details ?? null;
        }
    );
    
if(!success)
{
    // ===================================
    // ローカル保存競合
    // ===================================

    if(
        failureReason === "local-conflict" ||
        localSaveConflictState.detected
    )
    {
        throw createCloudRestoreError(
            "local-conflict",
            "別タブで保存データが変更されたため、復元を中止しました。"
        );
    }

    // ===================================
    // ローカル編集内容の変更
    // ===================================

    if(failureReason === "local-changed")
    {
        throw createCloudRestoreError(
            "local-changed",
            "ローカルの編集内容が変更されたため、復元を中止しました。"
        );
    }

    // ===================================
    // キャンセル
    // ===================================

    if(failureReason === "cancelled")
    {
        throw createCloudRestoreError(
            "cancelled",
            "復元処理が中止されました。"
        );
    }

    // ===================================
    // Web Locks非対応
    // ===================================

    if(failureReason === "unsupported")
    {
        throw createCloudRestoreError(
            "unsupported",
            "Web Locksが利用できないため復元できません。"
        );
    }
if(failureReason === "pending-recovery")
{
    throw createCloudRestoreError(
        "pending-recovery",
        "未処理の保存復旧情報があるため、クラウド復元を中止しました。"
    );
}
if(failureReason === "recovery-cleanup-failed")
{
    throw createCloudRestoreError(
        "recovery-cleanup-failed",
        "保存データの確定処理に失敗しました。"
    );
}

if(failureReason === "recovery-prepare-failed")
{
    const error = createCloudRestoreError(
        "recovery-prepare-failed",
        "復旧情報を作成できませんでした。"
    );

    error.recoveryMayRemain =
        failureDetails?.recoveryMayRemain ?? true;

    throw error;
}
    // ===================================
    // ロールバック失敗
    // ===================================

    if(failureReason === "rollback-failed")
    {
        throw createCloudRestoreError(
            "rollback-failed",
            "保存データの復旧処理に失敗しました。"
        );
    }

    // ===================================
    // Web Locks処理失敗
    // ===================================

    if(failureReason === "lock-failed")
    {
        throw createCloudRestoreError(
            "lock-failed",
            "Web Locksによる保存処理に失敗しました。"
        );
    }

    // ===================================
    // その他の書き込み失敗
    // ===================================

    throw createCloudRestoreError(
        "write-failed",
        "クラウドデータの書き込みに失敗しました。"
    );
}
    // 成功後は再読み込みまで自動保存を停止
        return true;
    }
catch(error)
{
    // ===================================
    // ロールバック失敗時は自動保存禁止
    // ===================================

if(
error.code === "rollback-failed" ||
error.code === "recovery-cleanup-failed" ||
error.code === "pending-recovery"
)
    {
        characterAutoSaveReady = false;

        console.error(
            "[クラウド復元]",
            "保存データの復旧に失敗したため、自動保存を停止しました。"
        );
    }
    else
    {
        // 従来の復旧処理
        characterAutoSaveReady =
            previousAutoSaveReady &&
            !localSaveConflictState.detected;
    }

    throw error;
}
}

// =======================================
// クラウド自動ダウンロードの確認
// =======================================

async function processCloudAutoDownload()
{
    const auto = cloudAutoDownloadState;
    // ===================================
    // 復旧情報がある場合はダウンロード停止
    // ===================================

    if(!canWriteWithoutPendingRecovery())
    {
        characterAutoSaveReady = false;

        stopCloudAutoDownload(
            "⚠ 未処理の保存復旧情報を検出しました。\n" +
            "自動ダウンロードを停止しました。"
        );

        return;
    }
    if(
        !auto.enabled ||
        auto.busy ||
        auto.starting ||
        document.hidden ||
        !characterAutoSaveReady
    )
    {
        return;
    }

    auto.busy = true;

    try
    {
        // ===================================
        // 自動アップロードとの同時動作を防止
        // ===================================

        if(
            cloudAutoUploadState.enabled ||
            cloudAutoUploadState.busy
        )
        {
            stopCloudAutoDownload(
                "自動アップロードが動作しているため停止しました。"
            );

            return;
        }

        // ===================================
        // 現在のローカル内容を確認
        // ===================================

        const localSnapshot =
            getCurrentCloudSnapshot();

        const localSignature =
            getCloudSnapshotSignature(
                localSnapshot
            );

        if(
            localSignature !==
            auto.baseSignature
        )
        {
            stopCloudAutoDownload(
                "⚠ ローカルの変更を検出しました。\n" +
                "自動ダウンロードを停止しました。\n" +
                "変更内容は保持されています。"
            );

            return;
        }

        // ===================================
        // クラウドデータを取得
        // ===================================

        const { userId, saved } =
            await getCloudCharacterSave();

        if(userId !== auto.userId)
        {
            throw new Error(
                "ログインアカウントが変更されました"
            );
        }

        if(!saved)
        {
            throw new Error(
                "クラウドに保存データがありません"
            );
        }

        const cloudRevision =
            Number(saved.revision);

        if(
            !Number.isSafeInteger(cloudRevision) ||
            cloudRevision < 1
        )
        {
            throw new Error(
                "クラウドの更新番号が不正です"
            );
        }

        const baseRevision =
            getCloudBaseRevision(userId);

        if(baseRevision === null)
        {
            throw new Error(
                "同期基準番号がありません"
            );
        }

        // ===================================
        // 更新されていない場合
        // ===================================

        if(cloudRevision === baseRevision)
        {
            return;
        }

        // 更新番号が戻っている場合は停止
        if(cloudRevision < baseRevision)
        {
            throw new Error(
                "クラウドの更新番号が以前より小さくなっています"
            );
        }

        // ===================================
        // クラウドの保存形式を検証
        // ===================================

        const cloudData =
            saved.save_data;

        validateCharacterImportData(
            cloudData
        );

        const cloudSnapshot = {
            slots: cloudData.slots,

            draft: {
                currentSaveSlot:
                    cloudData.draft.currentSaveSlot,

                data:
                    cloudData.draft.data
            }
        };

        // ===================================
        // 通信中にローカルが変わっていないか再確認
        // ===================================

        const latestLocal =
            getCurrentCloudSnapshot();

        const latestSignature =
            getCloudSnapshotSignature(
                latestLocal
            );

        if(
            latestSignature !==
            auto.baseSignature
        )
        {
            stopCloudAutoDownload(
                "⚠ クラウド確認中にローカルが変更されました。\n" +
                "自動復元を中止しました。"
            );

            return;
        }

        // ===================================
        // 更新番号だけ変わり内容が同じ場合
        // ===================================

        if(
            isSameCloudSnapshot(
                latestLocal,
                cloudSnapshot
            )
        )
        {
            setCloudBaseRevision(
                userId,
                cloudRevision
            );

            setCloudAutoDownloadStatus(
                "☁ 内容は一致しています。\n" +
                `同期基準番号：${cloudRevision}`
            );

            return;
        }

        // ===================================
        // クラウドの変更をローカルへ反映
        // ===================================

        setCloudAutoDownloadStatus(
            "クラウドの更新を検出しました。\n" +
            "保存データを復元しています..."
        );

        // 念のため自動アップロードが動作していないか再確認
        if(
            cloudAutoUploadState.enabled ||
            cloudAutoUploadState.busy
        )
        {
            throw new Error(
                "自動アップロードが動作中です"
            );
        }

// ===================================
// Web Locksを使用してクラウドデータを復元
// ===================================

await applyCloudDataToLocalStorageWithLock(
    cloudData
);

// ===================================
// 自動ダウンロードを停止
// ===================================

stopCloudAutoDownload(
    "☁ クラウドデータを復元しました。"
);
        // 更新後の基準番号を登録
        setCloudBaseRevision(
            userId,
            cloudRevision
        );

        // ===================================
        // ページ再読み込み
        // ===================================

        window.location.reload();
    }
    catch(error)
    {
        console.error(
            "クラウド自動ダウンロード失敗:",
            error
        );

        stopCloudAutoDownload(
            "⚠ 自動ダウンロードを停止しました。\n" +
            error.message
        );
    }
    finally
    {
        auto.busy = false;

        setCloudAutoDownloadStatus(
            document.getElementById(
                "cloudAutoDownloadStatus"
            )?.textContent ?? ""
        );
    }
}
// =======================================
// 自動ダウンロード開始
// =======================================

async function startCloudAutoDownload()
{
// ===================================
// 保存復旧中はクラウド自動処理を開始しない
// ===================================

if(isSaveRecoveryStopped())
{
    console.warn(
        "[クラウド同期]",
        "保存復旧の停止状態により開始を中止しました。"
    );

    return;
}
    const auto = cloudAutoDownloadState;
    // ===================================
    // 未処理の復旧情報がある場合は開始禁止
    // ===================================

    if(!canWriteWithoutPendingRecovery())
    {
        characterAutoSaveReady = false;

        stopCloudAutoDownload(
            "⚠ 未処理の保存復旧情報があります。\n" +
            "自動ダウンロードを開始できません。"
        );

        return;
    }
    if(auto.enabled || auto.starting)
    {
        return;
    }

    // 自動アップロードとの併用は禁止
    if(
        cloudAutoUploadState.enabled ||
        cloudAutoUploadState.starting ||
        cloudAutoUploadState.busy
    )
    {
        setCloudAutoDownloadStatus(
            "先に自動アップロードをOFFにしてください。"
        );

        return;
    }

    auto.starting = true;

    setCloudAutoDownloadStatus(
        "自動ダウンロードの開始準備中..."
    );

    try
    {
        const beforeSnapshot =
            getCurrentCloudSnapshot();

        const beforeSignature =
            getCloudSnapshotSignature(
                beforeSnapshot
            );

        const { userId, saved } =
            await getCloudCharacterSave();

        if(!saved)
        {
            throw new Error(
                "クラウドに保存データがありません"
            );
        }

        validateCharacterImportData(
            saved.save_data
        );

        const baseRevision =
            getCloudBaseRevision(userId);

        if(
            baseRevision === null ||
            baseRevision !== Number(saved.revision)
        )
        {
            throw new Error(
                "同期基準番号が一致していません。\n" +
                "先にデータを比較し、同期基準を登録してください。"
            );
        }

        const cloudSnapshot = {
            slots: saved.save_data.slots,

            draft: {
                currentSaveSlot:
                    saved.save_data.draft.currentSaveSlot,

                data:
                    saved.save_data.draft.data
            }
        };

        // 通信中にローカルが変更された場合も拒否
        const currentSnapshot =
            getCurrentCloudSnapshot();

        const currentSignature =
            getCloudSnapshotSignature(
                currentSnapshot
            );

        if(
            currentSignature !== beforeSignature ||
            !isSameCloudSnapshot(
                currentSnapshot,
                cloudSnapshot
            )
        )
        {
            throw new Error(
                "ローカルとクラウドの内容が一致していません。\n" +
                "先に内容を確認してください。"
            );
        }

        // 再度アップロード状態を確認
        if(
            cloudAutoUploadState.enabled ||
            cloudAutoUploadState.busy
        )
        {
            throw new Error(
                "自動アップロードが動作しています"
            );
        }

        auto.userId = userId;

        auto.baseSignature =
            currentSignature;

        auto.enabled = true;

        auto.timer = setInterval(
            processCloudAutoDownload,
            10000
        );

        setCloudAutoDownloadStatus(
            "☁ 自動ダウンロード有効\n" +
            `確認中の更新番号：${baseRevision}`
        );
    }
    catch(error)
    {
        console.error(
            "自動ダウンロード開始失敗:",
            error
        );

        stopCloudAutoDownload(
            "自動ダウンロードを開始できません。\n" +
            error.message
        );
    }
    finally
    {
        auto.starting = false;

        setCloudAutoDownloadStatus(
            document.getElementById(
                "cloudAutoDownloadStatus"
            )?.textContent ?? ""
        );
    }
}
// =======================================
// クラウド自動同期ON/OFF表示
// =======================================
function updateCloudAutoSyncIndicator()
{
    const indicator =
        document.getElementById(
            "cloudAutoSyncIndicator"
        );

    const authStatus =
        document.getElementById(
            "cloudAuthStatus"
        );

    if(!indicator || !authStatus)
    {
        return;
    }

    // ログイン状態は既存の表示から判定
    const loggedIn =
        authStatus.textContent.includes(
            "ログイン中"
        );

    // 未ログインなら表示しない
    indicator.hidden = !loggedIn;

    if(!loggedIn)
    {
        return;
    }

    // 自動同期の実際の状態
    const enabled =
        cloudAutoSyncState.enabled === true;

    indicator.textContent =
        enabled
            ? "自動同期ON"
            : "自動同期OFF";

    indicator.classList.toggle(
        "sync-on",
        enabled
    );

    indicator.classList.toggle(
        "sync-off",
        !enabled
    );
}
// =======================================
// 領域の折り畳み機能
// =======================================
function initializeSectionCollapsing()
{
    const buttons =
        document.querySelectorAll(
            ".section-toggle-button"
        );

    buttons.forEach(button =>
    {
        const targetId =
            button.dataset.collapseTarget;

        const target =
            document.getElementById(
                targetId
            );

        if(!target)
        {
            return;
        }

        // 初期状態は展開
        target.classList.remove(
            "section-collapsed"
        );

        button.textContent = "▼";
        button.setAttribute(
            "aria-expanded",
            "true"
        );

        button.addEventListener(
            "click",
            () =>
            {
                const collapsed =
                    target.classList.toggle(
                        "section-collapsed"
                    );

                button.textContent =
                    collapsed ? "▶" : "▼";

                button.setAttribute(
                    "aria-expanded",
                    String(!collapsed)
                );

                button.setAttribute(
                    "aria-label",
                    collapsed
                        ? "領域を展開する"
                        : "領域を折り畳む"
                );
            }
        );
    });
}
// =======================================
// すべての領域を一括開閉
// =======================================
function setAllSectionsCollapsed(collapsed)
{
    // HTML上の4領域
    document.querySelectorAll(
        ".section-toggle-button[data-collapse-target]"
    ).forEach(button =>
    {
        const target =
            document.getElementById(
                button.dataset.collapseTarget
            );

        if(!target)
        {
            return;
        }

        target.classList.toggle(
            "section-collapsed",
            collapsed
        );

        button.textContent =
            collapsed ? "▶" : "▼";

        button.setAttribute(
            "aria-expanded",
            String(!collapsed)
        );

        button.setAttribute(
            "aria-label",
            collapsed
                ? "領域を展開する"
                : "領域を折り畳む"
        );
    });

    // 動的生成される倍率欄
    const multiplierIds = [
        "equipmentMultiplierContent",
        "itemStatMultiplierContent"
    ];

    multiplierIds.forEach(id =>
    {
        multiplierCollapseState[id] =
            collapsed;

        const content =
            document.getElementById(id);

        if(!content)
        {
            return;
        }

        content.classList.toggle(
            "section-collapsed",
            collapsed
        );

        const button =
            content.previousElementSibling
                ?.querySelector(
                    ".section-toggle-button"
                );

        if(button)
        {
            button.textContent =
                collapsed ? "▶" : "▼";

            button.setAttribute(
                "aria-expanded",
                String(!collapsed)
            );

            button.setAttribute(
                "aria-label",
                collapsed
                    ? "領域を展開する"
                    : "領域を折り畳む"
            );
        }
    });
}
// =======================================
// 一括開閉ボタンの初期化
// =======================================
function initializeAllSectionButtons()
{
    document.getElementById(
        "collapseAllSectionsButton"
    )?.addEventListener(
        "click",
        () => setAllSectionsCollapsed(true)
    );

    document.getElementById(
        "expandAllSectionsButton"
    )?.addEventListener(
        "click",
        () => setAllSectionsCollapsed(false)
    );
}
// =======================================
// 折り畳み機能の初期化
// =======================================
function initializeAllCollapsing()
{
    initializeSectionCollapsing();
    initializeAllSectionButtons();
    initializeNewCharacterButton();
    initializeScrollToTopButton();
}
if(document.readyState === "loading")
{
    document.addEventListener(
        "DOMContentLoaded",
        initializeAllCollapsing,
        { once: true }
    );
}
else
{
    initializeAllCollapsing();
}
// =======================================
// 新しいキャラクターを作成
// =======================================
async function createNewCharacter()
{
    // 保存処理が停止している場合は中止
    if(
        !characterAutoSaveReady ||
        !canWriteLocalSave(false) ||
        characterSlotSaveState.busy ||
        characterDraftLockSaveBusy
    )
    {
        alert(
            "現在は新しいキャラクターを作成できません。\n" +
            "保存状態を確認してください。"
        );
        return;
    }

    const ok = confirm(
        "新しいキャラクターを作成しますか？\n\n" +
        "現在編集中の情報はすべてリセットされます。\n" +
        "保存していない変更は失われます。\n\n" +
        "保存済みスロットは変更されません。"
    );

    if(!ok)
    {
        return;
    }

    const data =
        createNewCharacterData();

    // 新しい編集中データ
    const draft = {
        version: SAVE_DATA_VERSION,
        savedAt: new Date().toISOString(),
        currentSaveSlot: null,
        data
    };

    // Web Locksで編集中データのみ保存
    const success =
        await writeSaveStorageWithLock(
            SAVE_STORAGE_KEYS.draft,
            draft
        );

    if(!success)
    {
        alert(
            "新しいキャラクターの作成に失敗しました。\n" +
            "現在の情報は維持されています。"
        );
        return;
    }

    // 自動保存の古い比較情報を破棄
    lastCharacterDraftSnapshot = null;

    // 新規データを画面に反映
    applyCharacterSaveData(data);

    // スロットとの紐づけを解除
    currentSaveSlot = null;
    updateCurrentSaveSlotDisplay();

    // 6か所すべて展開
    setAllSectionsCollapsed(false);

    // 新規作成後の画面内容を自動保存
    await saveCharacterDraftWithLock();

    console.log(
        "新しいキャラクターを作成しました"
    );
}
// =======================================
// 新規キャラクター作成ボタン
// =======================================
function initializeNewCharacterButton()
{
    const button =
        document.getElementById(
            "newCharacterButton"
        );

    if(!button)
    {
        return;
    }

    button.addEventListener(
        "click",
        createNewCharacter
    );
}
// =======================================
// ページ先頭へスクロール
// =======================================
function initializeScrollToTopButton()
{
    const button =
        document.getElementById(
            "scrollToTopButton"
        );

    if(!button)
    {
        return;
    }

    // ===================================
    // 必ずbody直下へ配置
    // ===================================
    if(button.parentElement !== document.body)
    {
        document.body.appendChild(button);
    }

    // ===================================
    // ページ先頭へスクロール
    // ===================================
    button.addEventListener(
        "click",
        () =>
        {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }
    );
}
// =======================================
// 入力・出力画面の表示切り替え
// =======================================

function initializeViewModeSwitching()
{
    const layout =
        document.getElementById("viewLayout");

    const inputView =
        document.getElementById("inputView");

    const outputView =
        document.getElementById("outputView");

    const buttons = {
        input: document.getElementById(
            "showInputViewButton"
        ),
        output: document.getElementById(
            "showOutputViewButton"
        ),
        split: document.getElementById(
            "showSplitViewButton"
        )
    };

    if(
        !layout ||
        !inputView ||
        !outputView ||
        Object.values(buttons).some(
            button => !button
        )
    )
    {
        return;
    }

    function setViewMode(mode)
    {
        layout.classList.remove(
            "mode-input",
            "mode-output",
            "mode-split"
        );

        layout.classList.add(
            `mode-${mode}`
        );
// 分割表示専用レイアウトの切り替え
const isSplit = mode === "split";

document.body.classList.toggle(
    "split-view-active",
    isSplit
);

// 分割表示へ切り替えたときはページ先頭へ
if(isSplit)
{
    window.scrollTo({
        top: 0,
        behavior: "instant"
    });
}
        // hidden属性とCSSの表示状態を一致させる
        inputView.hidden =
            mode === "output";

        outputView.hidden =
            mode === "input";

        for(const [key, button] of Object.entries(buttons))
        {
            const active = key === mode;

            button.classList.toggle(
                "active",
                active
            );

            button.setAttribute(
                "aria-pressed",
                String(active)
            );
        }
        // 分割表示時の表示領域の高さを更新
requestAnimationFrame(() => {
    updateSplitViewHeight();
});
    }

    buttons.input.addEventListener(
        "click",
        () => setViewMode("input")
    );

    buttons.output.addEventListener(
        "click",
        () => setViewMode("output")
    );

    buttons.split.addEventListener(
        "click",
        () => setViewMode("split")
    );

    // 初期状態
    setViewMode("input");
}

// =======================================
// 表示切り替え機能の初期化
// =======================================

if(document.readyState === "loading")
{
    document.addEventListener(
        "DOMContentLoaded",
        initializeViewModeSwitching,
        { once: true }
    );
}
else
{
    initializeViewModeSwitching();
}

// =======================================
// 分割表示の高さを調整
// =======================================

function updateSplitViewHeight()
{
    const layout =
        document.getElementById("viewLayout");

    if(
        !layout ||
        !layout.classList.contains("mode-split")
    )
    {
        return;
    }

    const toolbar =
        document.querySelector(".view-mode-toolbar");

    if(!toolbar)
    {
        return;
    }

    const rect =
        toolbar.getBoundingClientRect();

    const bottom =
        rect.bottom;

    layout.style.setProperty(
        "--view-layout-top",
        `${bottom}px`
    );
}

window.addEventListener(
    "resize",
    updateSplitViewHeight
);
// =======================================
// 分割表示専用：上書き保存ボタン
// =======================================

function initializeSplitOverwriteButton()
{
    const splitButton =
        document.getElementById(
            "splitOverwriteButton"
        );

    const originalButton =
        document.getElementById(
            "overwriteCharacterButton"
        );

    if(!splitButton || !originalButton)
    {
        return;
    }

    splitButton.addEventListener(
        "click",
        () => {
            originalButton.click();
        }
    );
}

// =======================================
// 初期化
// =======================================

if(document.readyState === "loading")
{
    document.addEventListener(
        "DOMContentLoaded",
        initializeSplitOverwriteButton,
        { once: true }
    );
}
else
{
    initializeSplitOverwriteButton();
}
// =======================================
// 出力タブ：入力変更の監視
// =======================================

function initializeCharacterBasicOutput()
{
    const inputView =
        document.getElementById("inputView");

    if(!inputView) return;

const refresh = () =>
{
    requestCharacterBasicOutputUpdate();
};
    
    inputView.addEventListener(
        "input",
        refresh
    );

    inputView.addEventListener(
        "change",
        refresh
    );

    updateCharacterBasicOutput();
}

if(document.readyState === "loading")
{
    document.addEventListener(
        "DOMContentLoaded",
        initializeCharacterBasicOutput,
        { once: true }
    );
}
else
{
    initializeCharacterBasicOutput();
}
// =======================================
// 追加ダメージの関連スキル
// =======================================

function getAdditionalDamageSkills()
{
    return skillData.filter(
        skill =>
        {
            const categories =
                Array.isArray(skill.スキル分類)
                    ? skill.スキル分類
                    : [skill.スキル分類];

            return categories.includes(
                "追加ダメージ"
            );
        }
    );
}
// =======================================
// 攻撃回数の関連スキル
// =======================================

function getAttackCountSkills()
{
    const targets = new Set([
        "攻撃回数変換",
        "回数才能",
        "ステータスLv依存式[回数含む]"
    ]);

    return skillData.filter(
        skill =>
        {
            const categories =
                Array.isArray(skill.スキル分類)
                    ? skill.スキル分類
                    : [skill.スキル分類];

            if(categories.includes("攻撃回数"))
            {
                return true;
            }

            return (skill.効果詳細 ?? []).some(
                effect =>
                    targets.has(effect.対象)
            );
        }
    );
}
// =======================================
// 必殺率の関連スキル
// =======================================

function getCriticalRateSkills()
{
    const currentJob =
        getSelectedJob("currentJobSelect");

    const jobMultiplier =
        currentJob
            ? getJobBattleStatMultiplier(
                currentJob.id,
                "必殺率"
            )
            : 0;

    const growthEffective =
        jobMultiplier !== null &&
        jobMultiplier !== 0;

    return skillData.filter(
        skill =>
        {
            const categories =
                Array.isArray(skill.スキル分類)
                    ? skill.スキル分類
                    : [skill.スキル分類];

            // 成長スキル
            if(categories.includes("成長スキル"))
            {
                return growthEffective;
            }

            // 必殺率への変換
            if(
                categories.includes(
                    "必殺率への変換"
                )
            )
            {
                return true;
            }

            // 必殺率・最大値
            return (skill.効果詳細 ?? []).some(
                effect =>
                    effect.対象 === "必殺率" ||
                    effect.対象 === "必殺率最大値"
            );
        }
    );
}
// =======================================
// 罠解除能力の関連スキル
// =======================================

function getTrapDisarmSkills()
{
    return skillData.filter(
        skill =>
        {
            const categories =
                Array.isArray(skill.スキル分類)
                    ? skill.スキル分類
                    : [skill.スキル分類];

            // 共通の成長スキル
            if(categories.includes("成長スキル"))
            {
                return true;
            }

            // 罠解除能力を対象とするスキル
            return (skill.効果詳細 ?? []).some(
                effect =>
                    effect.対象 === "罠解除能力"
            );
        }
    );
}
// =======================================
// 防御力の関連スキル
// =======================================

function getDefenseSkills()
{
    return skillData.filter(
        skill =>
        {
            const categories =
                Array.isArray(skill.スキル分類)
                    ? skill.スキル分類
                    : [skill.スキル分類];

            // 共通の成長スキル
            if(categories.includes("成長スキル"))
            {
                return true;
            }

            // 防御への変換
            if(categories.includes("防御への変換"))
            {
                return true;
            }

            // 防御力を対象とするスキル
            return (skill.効果詳細 ?? []).some(
                effect =>
                    effect.対象 === "防御力"
            );
        }
    );
}
// =======================================
// 回避能力の関連スキル
// =======================================

function getEvasionSkills()
{
    return skillData.filter(
        skill =>
        {
            const categories =
                Array.isArray(skill.スキル分類)
                    ? skill.スキル分類
                    : [skill.スキル分類];

            if(categories.includes("成長スキル"))
            {
                return true;
            }

            if(categories.includes("回避への変換"))
            {
                return true;
            }

            return (skill.効果詳細 ?? []).some(
                effect =>
                    effect.対象 === "回避能力"
            );
        }
    );
}
function getMagicHealingSkills()
{
    return skillData.filter(skill =>
    {
        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        return (
            categories.includes("成長スキル") ||
            categories.includes("回復への変換") ||
            (skill.効果詳細 ?? []).some(
                effect =>
                    effect.対象 === "魔法回復量"
            )
        );
    });
}
// =======================================
// 魔法防御力の関連スキル
// =======================================

function getMagicDefenseSkills()
{
    return skillData.filter(skill =>
    {
        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        return (
            categories.includes("成長スキル") ||
            categories.includes("魔防への変換") ||
            (skill.効果詳細 ?? []).some(
                effect =>
                    effect.対象 === "魔法防御力"
            )
        );
    });
}
function getMagicAttackSkills()
{
    return skillData.filter(skill =>
    {
        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        return (
            categories.includes("成長スキル") ||
            categories.includes("魔攻への変換") ||
            (skill.効果詳細 ?? []).some(
                effect =>
                    effect.対象 === "魔法攻撃力"
            )
        );
    });
}
// =======================================
// 攻撃力の関連スキル
// =======================================

function getAttackPowerSkills()
{
    return skillData.filter(skill =>
    {
        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        return (
            categories.includes("成長スキル") ||
            categories.includes("攻撃への変換") ||
            categories.includes("格闘スキル") ||
            (skill.効果詳細 ?? []).some(
                effect =>
                    effect.対象 === "攻撃力"
            )
        );
    });
}
// =======================================
// 命中精度の関連スキル
// =======================================

function getAccuracySkills()
{
    return skillData.filter(skill =>
    {
        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        return (
            categories.includes("成長スキル") ||
            categories.includes("命中への変換") ||
            Number(skill.id) === 11109 ||
            (skill.効果詳細 ?? []).some(
                effect =>
                    effect.対象 === "命中精度"
            )
        );
    });
}
// =======================================
// 最大HPの関連スキル
// =======================================

function getMaxHPSkills()
{
    return skillData.filter(skill =>
    {
        const categories =
            Array.isArray(skill.スキル分類)
                ? skill.スキル分類
                : [skill.スキル分類];

        return (
            categories.includes("成長スキル") ||
            categories.includes("HPへの変換") ||
            categories.includes("最大HP割合上昇") ||
            (skill.効果詳細 ?? []).some(
                effect =>
                    effect.対象 === "最大HP"
            )
        );
    });
}

// =======================================
// 戦闘能力値の差分計算
// =======================================

function calculateStatDifference(
    currentValue,
    savedValue
)
{
    const current = Number(currentValue);
    const saved = Number(savedValue);

    if(
        !Number.isFinite(current) ||
        !Number.isFinite(saved)
    )
    {
        return null;
    }

    const difference =
        normalizeCalculatedNumber(
            current - saved
        );

    const ratio =
        saved === 0
            ? null
            : current / saved;

    return {
        difference,
        ratio
    };
}

// =======================================
// 差分値の表示文字列
// =======================================

function formatStatDifference(value)
{
    if(!Number.isFinite(value))
    {
        return "―";
    }

    const text =
        String(
            normalizeCalculatedNumber(value)
        );

    return value > 0
        ? `+${text}`
        : text;
}

// =======================================
// 比差分値の表示文字列
// =======================================

function formatStatRatio(ratio)
{
    if(
        ratio === null ||
        !Number.isFinite(ratio)
    )
    {
        return "―";
    }

    // 保存値と現在値が同じ
    if(ratio === 1)
    {
        return "0.00%";
    }

    // 極端な増加・減少は倍率表示
    if(
        ratio >= 100 ||
        (ratio > 0 && ratio <= 0.01)
    )
    {
        return `×${normalizeCalculatedNumber(ratio)}`;
    }

    // 通常範囲は百分率
    const percent =
        (ratio - 1) * 100;

    return (
        (percent > 0 ? "+" : "") +
        percent.toFixed(2) +
        "%"
    );
}
// =======================================
// 攻撃回数：下限適用前の補足表示
// =======================================

function formatAttackCountRawValue(result)
{
    if(
        !result ||
        !Number.isFinite(result.rawValue) ||
        result.rawValue > 1
    )
    {
        return "";
    }

    return ` (${result.rawValue}回)`;
}
// =======================================
// 攻撃回数の出力表示
// =======================================

function updateAttackCountOutput()
{
    const area =
        document.getElementById(
            "outputAttackCount"
        );

    if(!area)
    {
        return;
    }

    updateAttackCountCalculated();

    const result =
        state.attackCountCalculated;

    area.replaceChildren();

    if(!result)
    {
        return;
    }

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent = "攻撃回数";

    const value =
        document.createElement("strong");

// 現在の攻撃回数
value.textContent =
    `${result.value}回`;

// 下限適用前の値は控えめに表示
const rawText =
    formatAttackCountRawValue(result);

if(rawText)
{
    const raw =
        document.createElement("span");

    raw.className =
        "output-attack-count-raw";

    raw.textContent =
        rawText;

    value.appendChild(raw);
}    
    const skillButton =
        createSkillReverseButton(
            "攻撃回数",
            getAttackCountSkills
        );

    row.append(
        label,
        value,
        skillButton
    );

    // 保存値との比較
    const savedResult =
        calculateSavedAttackCount();

    if(savedResult)
    {
        const difference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );
if(difference?.difference !== 0)
{

        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

comparison.textContent =
    `← ${savedResult.value}回` +
    formatAttackCountRawValue(savedResult) +
    ` [${formatStatDifference(
        difference?.difference
    )}回]`;
        
        row.appendChild(comparison);
}
    }

    area.appendChild(row);
}
// =======================================
// 必殺率：範囲外の参考値
// =======================================

function formatCriticalRateRawValue(result)
{
    if(
        !result ||
        !Number.isFinite(result.rawValue) ||
        (
            result.rawValue >= 1 &&
            result.rawValue <= result.maximum
        )
    )
    {
        return "";
    }

    return ` (${result.rawValue}%)`;
}
// =======================================
// 罠解除能力：下限補正前の参考値
// =======================================

function formatTrapDisarmRawValue(result)
{
    if(
        !result ||
        !Number.isFinite(result.rawValue) ||
        result.rawValue >= 1
    )
    {
        return "";
    }

    return ` (${result.rawValue})`;
}
// =======================================
// 防御力：下限補正前の参考値
// =======================================

function formatDefenseRawValue(result)
{
    if(
        !result ||
        !Number.isFinite(result.rawValue) ||
        result.rawValue >= 1
    )
    {
        return "";
    }

    return ` (${result.rawValue})`;
}
// =======================================
// 回避能力：下限補正前の参考値
// =======================================

function formatEvasionRawValue(result)
{
    if(
        !result ||
        !Number.isFinite(result.rawValue) ||
        result.rawValue >= 1
    )
    {
        return "";
    }

    return ` (${result.rawValue})`;
}
function formatMagicHealingRawValue(result)
{
    if(
        !result ||
        !Number.isFinite(result.rawValue) ||
        result.rawValue >= 1
    )
    {
        return "";
    }

    return ` (${result.rawValue})`;
}
// =======================================
// 魔法防御力：下限補正前の参考値
// =======================================

function formatMagicDefenseRawValue(result)
{
    if(
        !result ||
        !Number.isFinite(result.rawValue) ||
        result.rawValue >= 1
    )
    {
        return "";
    }

    return ` (${result.rawValue})`;
}
function formatMagicAttackRawValue(result)
{
    if(
        !result ||
        !Number.isFinite(result.rawValue) ||
        result.rawValue >= 1
    )
    {
        return "";
    }

    return ` (${result.rawValue})`;
}
// =======================================
// 攻撃力：下限補正前の参考値
// =======================================

function formatAttackPowerRawValue(result)
{
    if(
        !result ||
        !Number.isFinite(result.rawValue) ||
        result.rawValue >= 1
    )
    {
        return "";
    }

    return ` (${result.rawValue})`;
}
// =======================================
// 命中精度：下限補正前の参考値
// =======================================

function formatAccuracyRawValue(result)
{
    if(
        !result ||
        !Number.isFinite(result.rawValue) ||
        result.rawValue >= 1
    )
    {
        return "";
    }

    return ` (${result.rawValue})`;
}
// =======================================
// 最大HP：下限補正前の参考値
// =======================================

function formatMaxHPRawValue(result)
{
    if(
        !result ||
        !Number.isFinite(result.rawValue) ||
        result.rawValue >= 1
    )
    {
        return "";
    }

    return ` (${result.rawValue})`;
}
// =======================================
// 必殺率の出力表示
// =======================================

function updateCriticalRateOutput()
{
    const area =
        document.getElementById(
            "outputCriticalRate"
        );

    if(!area)
    {
        return;
    }

    const result =
        calculateCurrentCriticalRate();

    area.replaceChildren();

    if(!result)
    {
        return;
    }

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent = "必殺率";

    const value =
        document.createElement("strong");

    value.textContent =
        `${result.value}%`;

    // 上限・下限適用前の値
    const rawText =
        formatCriticalRateRawValue(result);

    if(rawText)
    {
        const raw =
            document.createElement("span");

        raw.className =
            "output-attack-count-raw";

        raw.textContent =
            rawText;

        value.appendChild(raw);
    }

    // 関連スキル
    const skillButton =
        createSkillReverseButton(
            "必殺率",
            getCriticalRateSkills
        );

    row.append(
        label,
        value,
        skillButton
    );

    // 保存値との比較
    const savedResult =
        calculateSavedCriticalRate();

    if(savedResult)
    {
        const difference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );
if(difference?.difference !== 0)
{
        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

        comparison.textContent =
            `← ${savedResult.value}%` +
            formatCriticalRateRawValue(savedResult) +
            ` [${formatStatDifference(
                difference?.difference
            )}%]`;

        row.appendChild(comparison);
}
    }

    area.appendChild(row);
}
// =======================================
// 罠解除能力の出力表示
// =======================================

function updateTrapDisarmOutput()
{
    const area =
        document.getElementById(
            "outputTrapDisarm"
        );

    if(!area)
    {
        return;
    }

    const result =
        calculateCurrentTrapDisarm();

    area.replaceChildren();

    if(!result)
    {
        return;
    }

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent = "罠解除能力";

    const value =
        document.createElement("strong");

    value.textContent =
        String(result.value);

    // 下限補正前の参考値
    const rawText =
        formatTrapDisarmRawValue(result);

    if(rawText)
    {
        const raw =
            document.createElement("span");

        raw.className =
            "output-attack-count-raw";

        raw.textContent =
            rawText;

        value.appendChild(raw);
    }

    // 関連スキル
    const skillButton =
        createSkillReverseButton(
            "罠解除能力",
            getTrapDisarmSkills
        );

    row.append(
        label,
        value,
        skillButton
    );

    // ===================================
    // 保存値との比較
    // ===================================

    const savedResult =
        calculateSavedTrapDisarm();

    if(savedResult)
    {
        const difference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );
if(difference?.difference !== 0)
{
        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

        comparison.textContent =
            `← ${savedResult.value}` +
            formatTrapDisarmRawValue(savedResult) +
            ` [${formatStatDifference(
                difference?.difference
            )}]`;

        row.appendChild(comparison);
}
    }

    area.appendChild(row);
}
// =======================================
// 防御力の出力表示
// =======================================

function updateDefenseOutput()
{
    const area =
        document.getElementById(
            "outputDefense"
        );

    if(!area)
    {
        return;
    }

    const result =
        calculateCurrentDefense();

    area.replaceChildren();

    if(!result)
    {
        return;
    }

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent = "防御力";

    const value =
        document.createElement("strong");

    value.textContent =
        String(result.value);

    // 下限補正前の参考値
    const rawText =
        formatDefenseRawValue(result);

    if(rawText)
    {
        const raw =
            document.createElement("span");

        raw.className =
            "output-attack-count-raw";

        raw.textContent =
            rawText;

        value.appendChild(raw);
    }

    // 関連スキル
    const skillButton =
        createSkillReverseButton(
            "防御力",
            getDefenseSkills
        );

    row.append(
        label,
        value,
        skillButton
    );

    // ===================================
    // 保存値との比較
    // ===================================

    const savedResult =
        calculateSavedDefense();

    if(savedResult)
    {
        const difference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );
if(difference?.difference !== 0)
{
        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

        comparison.textContent =
            `← ${savedResult.value}` +
            formatDefenseRawValue(savedResult) +
            ` [${formatStatDifference(
                difference?.difference
            )} / ${formatStatRatio(
                difference?.ratio
            )}]`;

        row.appendChild(comparison);
}
    }

    area.appendChild(row);
}
// =======================================
// 回避能力の出力表示
// =======================================

function updateEvasionOutput()
{
    const area =
        document.getElementById(
            "outputEvasion"
        );

    if(!area)
    {
        return;
    }

    const result =
        calculateCurrentEvasion();

    area.replaceChildren();

    if(!result)
    {
        return;
    }

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent = "回避能力";

    const value =
        document.createElement("strong");

    value.textContent =
        String(result.value);

    const rawText =
        formatEvasionRawValue(result);

    if(rawText)
    {
        const raw =
            document.createElement("span");

        raw.className =
            "output-attack-count-raw";

        raw.textContent =
            rawText;

        value.appendChild(raw);
    }

    const skillButton =
        createSkillReverseButton(
            "回避能力",
            getEvasionSkills
        );

    row.append(
        label,
        value,
        skillButton
    );

    // 保存値との比較
    const savedResult =
        calculateSavedEvasion();

    if(savedResult)
    {
        const difference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );
if(difference?.difference !== 0)
{
        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

        comparison.textContent =
            `← ${savedResult.value}` +
            formatEvasionRawValue(savedResult) +
            ` [${formatStatDifference(
                difference?.difference
            )} / ${formatStatRatio(
                difference?.ratio
            )}]`;

        row.appendChild(comparison);
}
    }

    area.appendChild(row);
}
function updateMagicHealingOutput()
{
    const area =
        document.getElementById(
            "outputMagicHealing"
        );

    if(!area)
    {
        return;
    }

    const result =
        calculateCurrentMagicHealing();

    area.replaceChildren();

    if(!result)
    {
        return;
    }

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent = "魔法回復量";

    const value =
        document.createElement("strong");

    value.textContent =
        String(result.value);

    const rawText =
        formatMagicHealingRawValue(result);

    if(rawText)
    {
        const raw =
            document.createElement("span");

        raw.className =
            "output-attack-count-raw";

        raw.textContent =
            rawText;

        value.appendChild(raw);
    }

    const skillButton =
        createSkillReverseButton(
            "魔法回復量",
            getMagicHealingSkills
        );

    row.append(
        label,
        value,
        skillButton
    );

    const savedResult =
        calculateSavedMagicHealing();

    if(savedResult)
    {
        const difference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );
if(difference?.difference !== 0)
{

        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

        comparison.textContent =
            `← ${savedResult.value}` +
            formatMagicHealingRawValue(savedResult) +
            ` [${formatStatDifference(
                difference?.difference
            )} / ${formatStatRatio(
                difference?.ratio
            )}]`;

        row.appendChild(comparison);
}
    }

    area.appendChild(row);
}
// =======================================
// 魔法防御力の出力表示
// =======================================

function updateMagicDefenseOutput()
{
    const area =
        document.getElementById(
            "outputMagicDefense"
        );

    if(!area)
    {
        return;
    }

    const result =
        calculateCurrentMagicDefense();

    area.replaceChildren();

    if(!result)
    {
        return;
    }

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent = "魔法防御力";

    const value =
        document.createElement("strong");

    value.textContent =
        String(result.value);

    const rawText =
        formatMagicDefenseRawValue(result);

    if(rawText)
    {
        const raw =
            document.createElement("span");

        raw.className =
            "output-attack-count-raw";

        raw.textContent =
            rawText;

        value.appendChild(raw);
    }

    const skillButton =
        createSkillReverseButton(
            "魔法防御力",
            getMagicDefenseSkills
        );

    row.append(
        label,
        value,
        skillButton
    );

    // ===================================
    // 保存値との比較
    // ===================================

    const savedResult =
        calculateSavedMagicDefense();

    if(savedResult)
    {
        const difference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );
if(difference?.difference !== 0)
{

        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

        comparison.textContent =
            `← ${savedResult.value}` +
            formatMagicDefenseRawValue(savedResult) +
            ` [${formatStatDifference(
                difference?.difference
            )} / ${formatStatRatio(
                difference?.ratio
            )}]`;

        row.appendChild(comparison);
}
    }

    area.appendChild(row);
}
function updateMagicAttackOutput()
{
    const area =
        document.getElementById(
            "outputMagicAttack"
        );

    if(!area)
    {
        return;
    }

    const result =
        calculateCurrentMagicAttack();

    area.replaceChildren();

    if(!result)
    {
        return;
    }

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent = "魔法攻撃力";

    const value =
        document.createElement("strong");

    value.textContent =
        String(result.value);

    const rawText =
        formatMagicAttackRawValue(result);

    if(rawText)
    {
        const raw =
            document.createElement("span");

        raw.className =
            "output-attack-count-raw";

        raw.textContent =
            rawText;

        value.appendChild(raw);
    }

    const skillButton =
        createSkillReverseButton(
            "魔法攻撃力",
            getMagicAttackSkills
        );

    row.append(
        label,
        value,
        skillButton
    );

    const savedResult =
        calculateSavedMagicAttack();

    if(savedResult)
    {
        const difference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );
if(difference?.difference !== 0)
{

        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

        comparison.textContent =
            `← ${savedResult.value}` +
            formatMagicAttackRawValue(savedResult) +
            ` [${formatStatDifference(
                difference?.difference
            )} / ${formatStatRatio(
                difference?.ratio
            )}]`;

        row.appendChild(comparison);
}
    }

    area.appendChild(row);
}
// =======================================
// 攻撃力の出力表示
// =======================================

function updateAttackPowerOutput()
{
    const area =
        document.getElementById(
            "outputAttackPower"
        );

    if(!area)
    {
        return;
    }

    const result =
        calculateCurrentAttackPower();

    area.replaceChildren();

    if(!result)
    {
        return;
    }

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent = "攻撃力";

    const value =
        document.createElement("strong");

    value.textContent =
        String(result.value);

// 格闘状態の表示
if(state.isUnarmed)
{
    const unarmedLabel =
        document.createElement("span");

    unarmedLabel.className =
        "output-battle-stat-detail";

    unarmedLabel.textContent =
        "（格闘）";

    value.appendChild(unarmedLabel);
}

    const rawText =
        formatAttackPowerRawValue(result);

    if(rawText)
    {
        const raw =
            document.createElement("span");

        raw.className =
            "output-attack-count-raw";

        raw.textContent =
            rawText;

        value.appendChild(raw);
    }

    const skillButton =
        createSkillReverseButton(
            "攻撃力",
            getAttackPowerSkills
        );

    row.append(
        label,
        value,
        skillButton
    );

    // ===================================
    // 保存値との比較
    // ===================================

    const savedResult =
        calculateSavedAttackPower();

    if(savedResult)
    {
        const difference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );
if(difference?.difference !== 0)
{

        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

        comparison.textContent =
            `← ${savedResult.value}` +
            formatAttackPowerRawValue(savedResult) +
            ` [${formatStatDifference(
                difference?.difference
            )} / ${formatStatRatio(
                difference?.ratio
            )}]`;

        row.appendChild(comparison);
}
    }

    area.appendChild(row);
}
// =======================================
// 命中精度の出力表示
// =======================================

function updateAccuracyOutput()
{
    const area =
        document.getElementById(
            "outputAccuracy"
        );

    if(!area)
    {
        return;
    }

    const result =
        calculateCurrentAccuracy();

    area.replaceChildren();

    if(!result)
    {
        return;
    }

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent = "命中精度";

    const value =
        document.createElement("strong");

    value.textContent =
        String(result.value);

    const rawText =
        formatAccuracyRawValue(result);

    if(rawText)
    {
        const raw =
            document.createElement("span");

        raw.className =
            "output-attack-count-raw";

        raw.textContent =
            rawText;

        value.appendChild(raw);
    }

    const skillButton =
        createSkillReverseButton(
            "命中精度",
            getAccuracySkills
        );

    row.append(
        label,
        value,
        skillButton
    );

    // ===================================
    // 保存値との比較
    // ===================================

    const savedResult =
        calculateSavedAccuracy();

    if(savedResult)
    {
        const difference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );
if(difference?.difference !== 0)
{

        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

        comparison.textContent =
            `← ${savedResult.value}` +
            formatAccuracyRawValue(savedResult) +
            ` [${formatStatDifference(
                difference?.difference
            )} / ${formatStatRatio(
                difference?.ratio
            )}]`;

        row.appendChild(comparison);
}
    }

    area.appendChild(row);
}
// =======================================
// 最大HPの出力表示
// =======================================

function updateMaxHPOutput()
{
    const area =
        document.getElementById(
            "outputMaxHP"
        );

    if(!area)
    {
        return;
    }

const result = measurePerformance(
    "最大HP：現在値計算",
    () => calculateCurrentMaxHP()
);
    
    area.replaceChildren();

    if(!result)
    {
        return;
    }

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent = "最大HP";

    const value =
        document.createElement("strong");

    value.textContent =
        String(result.value);

    const rawText =
        formatMaxHPRawValue(result);

    if(rawText)
    {
        const raw =
            document.createElement("span");

        raw.className =
            "output-attack-count-raw";

        raw.textContent =
            rawText;

        value.appendChild(raw);
    }

    const skillButton =
        createSkillReverseButton(
            "最大HP",
            getMaxHPSkills
        );

    row.append(
        label,
        value,
        skillButton
    );

    // ===================================
    // 保存値との比較
    // ===================================

const savedResult = measurePerformance(
    "最大HP：保存値計算",
    () => calculateSavedMaxHP()
);
    
    if(savedResult)
    {
        const difference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );
if(difference?.difference !== 0)
{

        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

        comparison.textContent =
            `← ${savedResult.value}` +
            formatMaxHPRawValue(savedResult) +
            ` [${formatStatDifference(
                difference?.difference
            )} / ${formatStatRatio(
                difference?.ratio
            )}]`;

        row.appendChild(comparison);
}
    }

    area.appendChild(row);
}
// =======================================
// 追加ダメージの出力表示
// =======================================

function updateAdditionalDamageOutput()
{
    const area =
        document.getElementById(
            "outputAdditionalDamage"
        );

    if(!area)
    {
        return;
    }

    updateAdditionalDamageCalculated();

    const result =
        state.additionalDamageCalculated;

    // 表示用倍率のみ四捨五入
    const multiplierText =
        (Math.round(
            (result.multiplier + Number.EPSILON) * 100
        ) / 100).toFixed(2);

    const baseText =
        result.base >= 0
            ? `+${result.base}`
            : String(result.base);

    area.replaceChildren();

    const row =
        document.createElement("div");

    row.className =
        "output-battle-stat-row";

    const label =
        document.createElement("span");

    label.textContent =
        "追加ダメージ";

    // ===================================
    // 計算結果と補足値を同じ列にまとめる
    // ===================================

    const valueContainer =
        document.createElement("div");

    valueContainer.className =
        "output-battle-stat-value-container";

    const value =
        document.createElement("strong");

    value.textContent =
        String(result.value);

    const detail =
        document.createElement("span");

    detail.className =
        "output-battle-stat-detail";

    detail.textContent =
        `(${baseText} × ${multiplierText}倍)`;

    valueContainer.append(
        value,
        detail
    );

    // ===================================
    // スキル逆引きボタン
    // ===================================

    const skillButton =
        createSkillReverseButton(
            "追加ダメージ",
            getAdditionalDamageSkills
        );

    // ===================================
    // 表示
    // ===================================

    row.append(
        label,
        valueContainer,
        skillButton
    );

    // ===================================
    // 保存データとの比較表示
    // ===================================

    const savedResult =
        calculateSavedAdditionalDamage();

    if(savedResult)
    {
        const comparison =
            document.createElement("span");

        comparison.className =
            "output-battle-stat-comparison";

        // 最終値の差分
        const finalDifference =
            calculateStatDifference(
                result.value,
                savedResult.value
            );

        // 基本値の差分
        const baseDifference =
            calculateStatDifference(
                result.base,
                savedResult.base
            );
if(finalDifference?.difference !== 0)
{

        const savedBaseText =
            savedResult.base >= 0
                ? `+${savedResult.base}`
                : String(savedResult.base);

        const finalDiffText =
            formatStatDifference(
                finalDifference?.difference
            );

        const ratioText =
            formatStatRatio(
                finalDifference?.ratio
            );

        const baseDiffText =
            formatStatDifference(
                baseDifference?.difference
            );

        comparison.textContent =
            `← ${savedResult.value} (${savedBaseText}) ` +
            `[${finalDiffText} / ${ratioText} / 基本${baseDiffText}]`;

        row.appendChild(
            comparison
        );
}
    }

    area.appendChild(row);
}
