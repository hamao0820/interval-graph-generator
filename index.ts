// 区間の型定義
type Interval = {
  id: number;
  left: number;
  right: number;
};

// 辺の型定義
type Edge = {
  from: number;
  to: number;
};

// グローバル状態
let intervals: Interval[] = [];
let nextId = 0;
let selectedInterval: { interval: Interval; handle: "left" | "right" } | null =
  null;
let selectedForSwap: number | null = null; // スワップ用に選択された区間のインデックス
let draggedIndex: number | null = null; // ドラッグ中の区間のインデックス

// 区間の追加
const addInterval = (left: number, right: number): Interval => {
  // 左端が右端より大きい場合は入れ替え
  if (left > right) {
    [left, right] = [right, left];
  }

  const interval: Interval = {
    id: nextId++,
    left,
    right,
  };

  intervals.push(interval);
  return interval;
};

// 区間の削除
const deleteInterval = (id: number): void => {
  intervals = intervals.filter((interval) => interval.id !== id);
};

// 区間の更新
const updateInterval = (id: number, left: number, right: number): void => {
  const interval = intervals.find((i) => i.id === id);
  if (interval) {
    // 左端が右端より大きい場合は入れ替え
    if (left > right) {
      [left, right] = [right, left];
    }
    interval.left = left;
    interval.right = right;
  }
};

// 2つの区間が交差するかチェック
const intervalsIntersect = (a: Interval, b: Interval): boolean => {
  return !(a.right < b.left || b.right < a.left);
};

// 区間グラフの辺リストを生成
const generateEdgeList = (): Edge[] => {
  const edges: Edge[] = [];

  for (let i = 0; i < intervals.length; i++) {
    for (let j = i + 1; j < intervals.length; j++) {
      const intervalI = intervals[i];
      const intervalJ = intervals[j];
      if (intervalI && intervalJ && intervalsIntersect(intervalI, intervalJ)) {
        edges.push({
          from: i,
          to: j,
        });
      }
    }
  }

  return edges;
};

// 区間をソート
const sortIntervals = (sortBy: "left" | "right", ascending: boolean): void => {
  if (sortBy === "left") {
    intervals.sort((a, b) => (ascending ? a.left - b.left : b.left - a.left));
  } else {
    intervals.sort((a, b) =>
      ascending ? a.right - b.right : b.right - a.right
    );
  }
};

// 区間aが区間bを完全に包含するかチェック（同じ区間も包含とみなす）
const intervalContains = (a: Interval, b: Interval): boolean => {
  return a.left <= b.left && b.right <= a.right;
};

// 極大区間だけを残す（完全に包含された区間を削除）
const keepMaximalIntervals = (): void => {
  const maximalIntervals: Interval[] = [];

  for (const interval of intervals) {
    let isMaximal = true;
    // 他の区間に完全に包含されているかチェック
    for (const other of intervals) {
      if (interval.id !== other.id) {
        // 完全に同じ区間の場合はIDが小さい方を残す
        if (
          interval.left === other.left &&
          interval.right === other.right &&
          interval.id > other.id
        ) {
          isMaximal = false;
          break;
        }
        // 真に包含されている場合
        if (
          intervalContains(other, interval) &&
          !(interval.left === other.left && interval.right === other.right)
        ) {
          isMaximal = false;
          break;
        }
      }
    }
    if (isMaximal) {
      maximalIntervals.push(interval);
    }
  }

  intervals = maximalIntervals;
};

// 孤立した区間を削除（どの区間とも交わっていない区間を削除）
const removeIsolatedIntervals = (): void => {
  const connectedIntervals: Interval[] = [];

  for (const interval of intervals) {
    let hasIntersection = false;
    // 他の区間と交わっているかチェック
    for (const other of intervals) {
      if (interval.id !== other.id && intervalsIntersect(interval, other)) {
        hasIntersection = true;
        break;
      }
    }
    if (hasIntersection) {
      connectedIntervals.push(interval);
    }
  }

  intervals = connectedIntervals;
};

// 2つの区間をスワップ
const swapIntervals = (index1: number, index2: number): void => {
  if (
    index1 < 0 ||
    index1 >= intervals.length ||
    index2 < 0 ||
    index2 >= intervals.length
  ) {
    return;
  }

  const temp = intervals[index1];
  const interval2 = intervals[index2];
  if (temp && interval2) {
    intervals[index1] = interval2;
    intervals[index2] = temp;
  }
};

// 区間を1つ上に移動
const moveIntervalUp = (index: number): void => {
  if (index > 0) {
    swapIntervals(index, index - 1);
  }
};

// 区間を1つ下に移動
const moveIntervalDown = (index: number): void => {
  if (index < intervals.length - 1) {
    swapIntervals(index, index + 1);
  }
};

// ランダムに区間を生成（追加）
const generateRandomIntervals = (
  count: number,
  minPoint: number,
  maxPoint: number,
  allowContainment: boolean
): void => {
  if (count <= 0 || minPoint >= maxPoint) {
    return;
  }

  // 既存の区間に追加（クリアしない）
  for (let i = 0; i < count; i++) {
    let left: number, right: number;
    let attempts = 0;
    const maxAttempts = 100; // 無限ループ防止

    do {
      // ランダムに2つの点を選び、小さい方を左端、大きい方を右端に
      const point1 =
        Math.floor(Math.random() * (maxPoint - minPoint + 1)) + minPoint;
      const point2 =
        Math.floor(Math.random() * (maxPoint - minPoint + 1)) + minPoint;

      left = Math.min(point1, point2);
      right = Math.max(point1, point2);

      // 左端と右端が同じ場合は右端を+1
      if (left === right) {
        right = Math.min(right + 1, maxPoint);
      }

      attempts++;
      if (attempts >= maxAttempts) {
        break; // 試行回数超過で追加
      }

      // 包含を許さない場合、既存の区間との包含関係をチェック
      if (!allowContainment) {
        const newInterval: Interval = { id: -1, left, right };
        let hasContainment = false;

        for (const existing of intervals) {
          if (
            intervalContains(existing, newInterval) ||
            intervalContains(newInterval, existing)
          ) {
            hasContainment = true;
            break;
          }
        }

        if (!hasContainment) {
          break; // 包含関係がないのでOK
        }
      } else {
        break; // 包含を許すので無条件OK
      }
    } while (true);

    addInterval(left, right);
  }
};

// 辺リストを文字列に変換（競技プログラミング形式）
const edgeListToString = (edges: Edge[]): string => {
  const n = intervals.length;
  const m = edges.length;

  if (m === 0) {
    return `${n} 0\n辺がありません（頂点のみのグラフ）`;
  }

  let result = `${n} ${m}\n`;
  result += edges.map((e) => `${e.from} ${e.to}`).join("\n");
  return result;
};

// 区間を文字列に変換
const intervalsToString = (): string => {
  const n = intervals.length;
  let result = `${n}\n`;
  result += intervals
    .map(
      (interval) => `${Math.round(interval.left)} ${Math.round(interval.right)}`
    )
    .join("\n");
  return result;
};

// 文字列から区間を生成
const parseIntervalsFromString = (text: string): boolean => {
  try {
    const lines = text
      .trim()
      .split("\n")
      .filter((line) => line.trim() !== "");
    if (lines.length === 0) {
      return false;
    }

    const firstLine = lines[0];
    if (!firstLine) {
      alert("1行目が空です");
      return false;
    }

    const n = parseInt(firstLine);
    if (isNaN(n) || n < 0) {
      alert("1行目は区間の数（0以上の整数）を指定してください");
      return false;
    }

    if (lines.length - 1 !== n) {
      alert(`区間の数が一致しません（指定: ${n}, 実際: ${lines.length - 1}）`);
      return false;
    }

    const newIntervals: Interval[] = [];
    for (let i = 1; i <= n; i++) {
      const line = lines[i];
      if (!line) continue;

      const parts = line.split(/\s+/).filter((s) => s.trim() !== "");
      if (parts.length !== 2) {
        alert(`${i}行目の形式が不正です: "${line}"`);
        return false;
      }

      const leftStr = parts[0];
      const rightStr = parts[1];

      if (!leftStr || !rightStr) {
        alert(`${i}行目の値が不正です: "${line}"`);
        return false;
      }

      const left = parseInt(leftStr);
      const right = parseInt(rightStr);

      if (isNaN(left) || isNaN(right)) {
        alert(`${i}行目の数値が不正です: "${line}"`);
        return false;
      }

      newIntervals.push({ id: nextId++, left, right });
    }

    // 成功したら既存の区間を置き換え
    intervals = newIntervals;
    return true;
  } catch (error) {
    alert("パースエラーが発生しました");
    return false;
  }
};

// Canvas描画関連
const drawIntervals = (canvas: HTMLCanvasElement): void => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // 区間の数に応じてCanvasの高さを調整
  const intervalHeight = 30;
  const spacing = 10;
  const bottomMargin = 50; // 数直線と目盛りのための下余白
  const topMargin = 20;
  const minHeight = 400;
  const requiredHeight =
    topMargin + intervals.length * (intervalHeight + spacing) + bottomMargin;
  canvas.height = Math.max(minHeight, requiredHeight);

  // キャンバスをクリア
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (intervals.length === 0) {
    ctx.fillStyle = "#999";
    ctx.font = "16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("区間を追加してください", canvas.width / 2, canvas.height / 2);
    return;
  }

  // 区間の範囲を取得
  let minVal = Infinity;
  let maxVal = -Infinity;

  for (const interval of intervals) {
    minVal = Math.min(minVal, interval.left);
    maxVal = Math.max(maxVal, interval.right);
  }

  // マージンを追加
  const range = maxVal - minVal;
  const margin = range * 0.1 || 1;
  minVal -= margin;
  maxVal += margin;

  // スケーリング関数
  const padding = 50;
  const drawWidth = canvas.width - 2 * padding;
  const scaleX = (val: number): number => {
    return padding + ((val - minVal) / (maxVal - minVal)) * drawWidth;
  };

  // 数直線を描画
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padding, canvas.height - 30);
  ctx.lineTo(canvas.width - padding, canvas.height - 30);
  ctx.stroke();

  // 目盛りを描画（整数単位）
  ctx.fillStyle = "#333";
  ctx.font = "12px sans-serif";
  ctx.textAlign = "center";

  const minTick = Math.floor(minVal);
  const maxTick = Math.ceil(maxVal);
  const tickRange = maxTick - minTick;

  // 適切な間隔を計算（1, 2, 5, 10, 20, 50, 100, ...）
  let tickInterval = 1;
  if (tickRange > 100) tickInterval = 20;
  else if (tickRange > 50) tickInterval = 10;
  else if (tickRange > 20) tickInterval = 5;
  else if (tickRange > 10) tickInterval = 2;

  for (
    let val = Math.ceil(minVal / tickInterval) * tickInterval;
    val <= maxVal;
    val += tickInterval
  ) {
    const x = scaleX(val);

    ctx.beginPath();
    ctx.moveTo(x, canvas.height - 30);
    ctx.lineTo(x, canvas.height - 25);
    ctx.stroke();

    ctx.fillText(val.toString(), x, canvas.height - 10);
  }

  // 各区間を描画
  intervals.forEach((interval, index) => {
    const y = 40 + index * (intervalHeight + spacing);
    const x1 = scaleX(interval.left);
    const x2 = scaleX(interval.right);

    // 選択状態の背景
    if (selectedForSwap === index) {
      ctx.fillStyle = "rgba(33, 150, 243, 0.1)";
      ctx.fillRect(0, y, canvas.width, intervalHeight);
    }

    // 区間の線
    ctx.strokeStyle = selectedForSwap === index ? "#2196F3" : "#4CAF50";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x1, y + intervalHeight / 2);
    ctx.lineTo(x2, y + intervalHeight / 2);
    ctx.stroke();

    // 端点の円
    ctx.fillStyle = selectedForSwap === index ? "#2196F3" : "#4CAF50";
    ctx.beginPath();
    ctx.arc(x1, y + intervalHeight / 2, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x2, y + intervalHeight / 2, 6, 0, Math.PI * 2);
    ctx.fill();

    // ラベル（区間の上に表示）
    ctx.fillStyle = "#333";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`頂点 ${index}`, 10, y + 5);

    // 区間の値（整数表示）
    ctx.font = "11px sans-serif";
    ctx.fillStyle = "#666";
    ctx.fillText(
      `[${Math.round(interval.left)}, ${Math.round(interval.right)}]`,
      10,
      y + 18
    );
  });
};

// Canvasでのマウスイベント処理
const getIntervalAtPosition = (
  canvas: HTMLCanvasElement,
  x: number,
  y: number
): { interval: Interval; handle: "left" | "right"; index: number } | null => {
  if (intervals.length === 0) return null;

  let minVal = Infinity;
  let maxVal = -Infinity;

  for (const interval of intervals) {
    minVal = Math.min(minVal, interval.left);
    maxVal = Math.max(maxVal, interval.right);
  }

  const range = maxVal - minVal;
  const margin = range * 0.1 || 1;
  minVal -= margin;
  maxVal += margin;

  const padding = 50;
  const drawWidth = canvas.width - 2 * padding;
  const scaleX = (val: number): number => {
    return padding + ((val - minVal) / (maxVal - minVal)) * drawWidth;
  };

  const intervalHeight = 30;
  const spacing = 10;

  for (let i = 0; i < intervals.length; i++) {
    const interval = intervals[i];
    if (!interval) continue;

    const yPos = 40 + i * (intervalHeight + spacing);
    const x1 = scaleX(interval.left);
    const x2 = scaleX(interval.right);

    // 左端の円をチェック
    const distLeft = Math.sqrt(
      (x - x1) ** 2 + (y - (yPos + intervalHeight / 2)) ** 2
    );
    if (distLeft < 10) {
      return { interval, handle: "left", index: i };
    }

    // 右端の円をチェック
    const distRight = Math.sqrt(
      (x - x2) ** 2 + (y - (yPos + intervalHeight / 2)) ** 2
    );
    if (distRight < 10) {
      return { interval, handle: "right", index: i };
    }
  }

  return null;
};

// Canvas上で区間全体がクリックされたかチェック
const getIntervalIndexAtPosition = (
  canvas: HTMLCanvasElement,
  x: number,
  y: number
): number | null => {
  if (intervals.length === 0) return null;

  const intervalHeight = 30;
  const spacing = 10;

  for (let i = 0; i < intervals.length; i++) {
    const yPos = 40 + i * (intervalHeight + spacing);

    // y座標が区間の範囲内かチェック
    if (y >= yPos && y <= yPos + intervalHeight) {
      return i;
    }
  }

  return null;
};

// 座標から値に変換
const getValueFromX = (canvas: HTMLCanvasElement, x: number): number => {
  if (intervals.length === 0) return x;

  let minVal = Infinity;
  let maxVal = -Infinity;

  for (const interval of intervals) {
    minVal = Math.min(minVal, interval.left);
    maxVal = Math.max(maxVal, interval.right);
  }

  const range = maxVal - minVal;
  const margin = range * 0.1 || 1;
  minVal -= margin;
  maxVal += margin;

  const padding = 50;
  const drawWidth = canvas.width - 2 * padding;

  const ratio = (x - padding) / drawWidth;
  return minVal + ratio * (maxVal - minVal);
};

// UI初期化
const initUI = (): void => {
  const leftInput = document.getElementById("leftInput") as HTMLInputElement;
  const rightInput = document.getElementById("rightInput") as HTMLInputElement;
  const addButton = document.getElementById("addButton") as HTMLButtonElement;
  const intervalList = document.getElementById(
    "intervalList"
  ) as HTMLDivElement;
  const sortRightAscButton = document.getElementById(
    "sortRightAscButton"
  ) as HTMLButtonElement;
  const sortRightDescButton = document.getElementById(
    "sortRightDescButton"
  ) as HTMLButtonElement;
  const sortLeftAscButton = document.getElementById(
    "sortLeftAscButton"
  ) as HTMLButtonElement;
  const sortLeftDescButton = document.getElementById(
    "sortLeftDescButton"
  ) as HTMLButtonElement;
  const generateButton = document.getElementById(
    "generateButton"
  ) as HTMLButtonElement;
  const edgeListOutput = document.getElementById(
    "edgeListOutput"
  ) as HTMLTextAreaElement;
  const generateIntervalButton = document.getElementById(
    "generateIntervalButton"
  ) as HTMLButtonElement;
  const applyIntervalButton = document.getElementById(
    "applyIntervalButton"
  ) as HTMLButtonElement;
  const intervalOutput = document.getElementById(
    "intervalOutput"
  ) as HTMLTextAreaElement;
  const clearAllButton = document.getElementById(
    "clearAllButton"
  ) as HTMLButtonElement;
  const canvas = document.getElementById("intervalCanvas") as HTMLCanvasElement;

  // ランダム生成用の要素
  const randomCountInput = document.getElementById(
    "randomCount"
  ) as HTMLInputElement;
  const randomMinInput = document.getElementById(
    "randomMin"
  ) as HTMLInputElement;
  const randomMaxInput = document.getElementById(
    "randomMax"
  ) as HTMLInputElement;
  const randomButton = document.getElementById(
    "randomButton"
  ) as HTMLButtonElement;
  const allowContainmentCheckbox = document.getElementById(
    "allowContainment"
  ) as HTMLInputElement;
  const maximalButton = document.getElementById(
    "maximalButton"
  ) as HTMLButtonElement;
  const removeIsolatedButton = document.getElementById(
    "removeIsolatedButton"
  ) as HTMLButtonElement;

  // 区間リストのUI更新
  const updateIntervalList = (): void => {
    intervalList.innerHTML = "";

    intervals.forEach((interval, index) => {
      const item = document.createElement("div");
      item.className = "interval-item";
      item.draggable = true;
      item.dataset.index = index.toString();

      // ドラッグ開始
      item.addEventListener("dragstart", (e) => {
        draggedIndex = index;
        item.style.opacity = "0.5";
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/html", item.innerHTML);
        }
      });

      // ドラッグ終了
      item.addEventListener("dragend", () => {
        item.style.opacity = "1";
        draggedIndex = null;
      });

      // ドラッグオーバー
      item.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (e.dataTransfer) {
          e.dataTransfer.dropEffect = "move";
        }
        item.style.borderTop = "2px solid #2196F3";
      });

      // ドラッグリーブ
      item.addEventListener("dragleave", () => {
        item.style.borderTop = "";
      });

      // ドロップ
      item.addEventListener("drop", (e) => {
        e.preventDefault();
        item.style.borderTop = "";

        if (draggedIndex !== null && draggedIndex !== index) {
          // 配列要素を移動
          const draggedInterval = intervals[draggedIndex];
          if (draggedInterval) {
            intervals.splice(draggedIndex, 1);
            // ドラッグ元が上にある場合はインデックスを調整
            const targetIndex = draggedIndex < index ? index - 1 : index;
            intervals.splice(targetIndex, 0, draggedInterval);
            updateIntervalList();
            drawIntervals(canvas);
          }
        }
      });

      const label = document.createElement("span");
      label.textContent = `区間 ${index}: `;

      const leftInputElem = document.createElement("input");
      leftInputElem.type = "number";
      leftInputElem.value = Math.round(interval.left).toString();
      leftInputElem.step = "1";
      leftInputElem.addEventListener("change", () => {
        const newLeft = Math.round(parseFloat(leftInputElem.value));
        updateInterval(interval.id, newLeft, interval.right);
        updateIntervalList();
        drawIntervals(canvas);
      });

      const separator = document.createElement("span");
      separator.textContent = " ~ ";

      const rightInputElem = document.createElement("input");
      rightInputElem.type = "number";
      rightInputElem.value = Math.round(interval.right).toString();
      rightInputElem.step = "1";
      rightInputElem.addEventListener("change", () => {
        const newRight = Math.round(parseFloat(rightInputElem.value));
        updateInterval(interval.id, interval.left, newRight);
        updateIntervalList();
        drawIntervals(canvas);
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.className = "delete";
      deleteBtn.textContent = "削除";
      deleteBtn.addEventListener("click", () => {
        deleteInterval(interval.id);
        updateIntervalList();
        drawIntervals(canvas);
      });

      item.appendChild(label);
      item.appendChild(leftInputElem);
      item.appendChild(separator);
      item.appendChild(rightInputElem);
      item.appendChild(deleteBtn);

      intervalList.appendChild(item);
    });
  };

  // 区間追加ボタン
  addButton.addEventListener("click", () => {
    const left = Math.round(parseFloat(leftInput.value));
    const right = Math.round(parseFloat(rightInput.value));

    if (isNaN(left) || isNaN(right)) {
      alert("有効な数値を入力してください");
      return;
    }

    addInterval(left, right);
    updateIntervalList();
    drawIntervals(canvas);
  });

  // 右端昇順ソートボタン
  sortRightAscButton.addEventListener("click", () => {
    sortIntervals("right", true);
    updateIntervalList();
    drawIntervals(canvas);
  });

  // 右端降順ソートボタン
  sortRightDescButton.addEventListener("click", () => {
    sortIntervals("right", false);
    updateIntervalList();
    drawIntervals(canvas);
  });

  // 左端昇順ソートボタン
  sortLeftAscButton.addEventListener("click", () => {
    sortIntervals("left", true);
    updateIntervalList();
    drawIntervals(canvas);
  });

  // 左端降順ソートボタン
  sortLeftDescButton.addEventListener("click", () => {
    sortIntervals("left", false);
    updateIntervalList();
    drawIntervals(canvas);
  });

  // ランダム生成ボタン
  randomButton.addEventListener("click", () => {
    const count = parseInt(randomCountInput.value);
    const minPoint = parseInt(randomMinInput.value);
    const maxPoint = parseInt(randomMaxInput.value);
    const allowContainment = allowContainmentCheckbox.checked;

    if (isNaN(count) || isNaN(minPoint) || isNaN(maxPoint)) {
      alert("有効な数値を入力してください");
      return;
    }

    if (count <= 0) {
      alert("区間の数は1以上にしてください");
      return;
    }

    if (minPoint >= maxPoint) {
      alert("最大点は最小点より大きくしてください");
      return;
    }

    generateRandomIntervals(count, minPoint, maxPoint, allowContainment);
    updateIntervalList();
    drawIntervals(canvas);
  });

  // 極大区間抽出ボタン
  maximalButton.addEventListener("click", () => {
    keepMaximalIntervals();
    updateIntervalList();
    drawIntervals(canvas);
  });

  // 孤立した区間を削除ボタン
  removeIsolatedButton.addEventListener("click", () => {
    removeIsolatedIntervals();
    updateIntervalList();
    drawIntervals(canvas);
  });

  // 全削除ボタン
  clearAllButton.addEventListener("click", () => {
    intervals = [];
    updateIntervalList();
    drawIntervals(canvas);
  });

  // 辺リスト生成ボタン
  generateButton.addEventListener("click", () => {
    const edges = generateEdgeList();
    edgeListOutput.value = edgeListToString(edges);
  });

  // 区間の文字列表現生成ボタン
  generateIntervalButton.addEventListener("click", () => {
    intervalOutput.value = intervalsToString();
  });

  // 区間の文字列表現適用ボタン
  applyIntervalButton.addEventListener("click", () => {
    if (parseIntervalsFromString(intervalOutput.value)) {
      updateIntervalList();
      drawIntervals(canvas);
    }
  });

  // Canvas マウスイベント
  let isDragging = false;

  canvas.addEventListener("mousedown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const hit = getIntervalAtPosition(canvas, x, y);

    // Shiftキーが押されている場合は選択・スワップモード
    if (e.shiftKey) {
      const clickedIndex = getIntervalIndexAtPosition(canvas, x, y);
      if (clickedIndex !== null) {
        if (selectedForSwap === null) {
          // 最初の選択
          selectedForSwap = clickedIndex;
        } else if (selectedForSwap === clickedIndex) {
          // 同じ区間をクリックしたので選択解除
          selectedForSwap = null;
        } else {
          // 2つ目の選択: スワップを実行
          swapIntervals(selectedForSwap, clickedIndex);
          selectedForSwap = null;
          updateIntervalList();
        }
        drawIntervals(canvas);
      }
      return;
    }

    // 通常のドラッグモード
    if (hit) {
      selectedInterval = { interval: hit.interval, handle: hit.handle };
      isDragging = true;
      canvas.style.cursor = "grabbing";
    }
  });

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (isDragging && selectedInterval) {
      const value = Math.round(getValueFromX(canvas, x));
      const interval = selectedInterval.interval;

      if (selectedInterval.handle === "left") {
        updateInterval(interval.id, value, interval.right);
      } else {
        updateInterval(interval.id, interval.left, value);
      }

      updateIntervalList();
      drawIntervals(canvas);
    } else {
      const hit = getIntervalAtPosition(canvas, x, y);
      canvas.style.cursor = hit ? "grab" : "crosshair";
    }
  });

  canvas.addEventListener("mouseup", () => {
    isDragging = false;
    selectedInterval = null;
    canvas.style.cursor = "crosshair";
  });

  canvas.addEventListener("mouseleave", () => {
    isDragging = false;
    selectedInterval = null;
    canvas.style.cursor = "crosshair";
  });

  // 初期描画
  drawIntervals(canvas);
};

// DOM読み込み完了後に初期化
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initUI);
} else {
  initUI();
}
