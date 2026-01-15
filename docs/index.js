// index.ts
var intervals = [];
var nextId = 0;
var selectedInterval = null;
var selectedForSwap = null;
var draggedIndex = null;
var addInterval = (left, right) => {
  if (left > right) {
    [left, right] = [right, left];
  }
  const interval = {
    id: nextId++,
    left,
    right
  };
  intervals.push(interval);
  return interval;
};
var deleteInterval = (id) => {
  intervals = intervals.filter((interval) => interval.id !== id);
};
var updateInterval = (id, left, right) => {
  const interval = intervals.find((i) => i.id === id);
  if (interval) {
    if (left > right) {
      [left, right] = [right, left];
    }
    interval.left = left;
    interval.right = right;
  }
};
var intervalsIntersect = (a, b) => {
  return !(a.right < b.left || b.right < a.left);
};
var generateEdgeList = () => {
  const edges = [];
  for (let i = 0;i < intervals.length; i++) {
    for (let j = i + 1;j < intervals.length; j++) {
      const intervalI = intervals[i];
      const intervalJ = intervals[j];
      if (intervalI && intervalJ && intervalsIntersect(intervalI, intervalJ)) {
        edges.push({
          from: i,
          to: j
        });
      }
    }
  }
  return edges;
};
var sortIntervals = (sortBy, ascending) => {
  if (sortBy === "left") {
    intervals.sort((a, b) => ascending ? a.left - b.left : b.left - a.left);
  } else {
    intervals.sort((a, b) => ascending ? a.right - b.right : b.right - a.right);
  }
};
var intervalContains = (a, b) => {
  return a.left <= b.left && b.right <= a.right;
};
var keepMaximalIntervals = () => {
  const maximalIntervals = [];
  for (const interval of intervals) {
    let isMaximal = true;
    for (const other of intervals) {
      if (interval.id !== other.id) {
        if (interval.left === other.left && interval.right === other.right && interval.id > other.id) {
          isMaximal = false;
          break;
        }
        if (intervalContains(other, interval) && !(interval.left === other.left && interval.right === other.right)) {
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
var removeIsolatedIntervals = () => {
  const connectedIntervals = [];
  for (const interval of intervals) {
    let hasIntersection = false;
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
var swapIntervals = (index1, index2) => {
  if (index1 < 0 || index1 >= intervals.length || index2 < 0 || index2 >= intervals.length) {
    return;
  }
  const temp = intervals[index1];
  const interval2 = intervals[index2];
  if (temp && interval2) {
    intervals[index1] = interval2;
    intervals[index2] = temp;
  }
};
var generateRandomIntervals = (count, minPoint, maxPoint, allowContainment) => {
  if (count <= 0 || minPoint >= maxPoint) {
    return;
  }
  for (let i = 0;i < count; i++) {
    let left, right;
    let attempts = 0;
    const maxAttempts = 100;
    do {
      const point1 = Math.floor(Math.random() * (maxPoint - minPoint + 1)) + minPoint;
      const point2 = Math.floor(Math.random() * (maxPoint - minPoint + 1)) + minPoint;
      left = Math.min(point1, point2);
      right = Math.max(point1, point2);
      if (left === right) {
        right = Math.min(right + 1, maxPoint);
      }
      attempts++;
      if (attempts >= maxAttempts) {
        break;
      }
      if (!allowContainment) {
        const newInterval = { id: -1, left, right };
        let hasContainment = false;
        for (const existing of intervals) {
          if (intervalContains(existing, newInterval) || intervalContains(newInterval, existing)) {
            hasContainment = true;
            break;
          }
        }
        if (!hasContainment) {
          break;
        }
      } else {
        break;
      }
    } while (true);
    addInterval(left, right);
  }
};
var edgeListToString = (edges) => {
  const n = intervals.length;
  const m = edges.length;
  if (m === 0) {
    return `${n} 0
辺がありません（頂点のみのグラフ）`;
  }
  let result = `${n} ${m}
`;
  result += edges.map((e) => `${e.from} ${e.to}`).join(`
`);
  return result;
};
var intervalsToString = () => {
  const n = intervals.length;
  let result = `${n}
`;
  result += intervals.map((interval) => `${Math.round(interval.left)} ${Math.round(interval.right)}`).join(`
`);
  return result;
};
var parseIntervalsFromString = (text) => {
  try {
    const lines = text.trim().split(`
`).filter((line) => line.trim() !== "");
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
    const newIntervals = [];
    for (let i = 1;i <= n; i++) {
      const line = lines[i];
      if (!line)
        continue;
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
    intervals = newIntervals;
    return true;
  } catch (error) {
    alert("パースエラーが発生しました");
    return false;
  }
};
var drawIntervals = (canvas) => {
  const ctx = canvas.getContext("2d");
  if (!ctx)
    return;
  const intervalHeight = 30;
  const spacing = 10;
  const bottomMargin = 50;
  const topMargin = 20;
  const minHeight = 400;
  const requiredHeight = topMargin + intervals.length * (intervalHeight + spacing) + bottomMargin;
  canvas.height = Math.max(minHeight, requiredHeight);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (intervals.length === 0) {
    ctx.fillStyle = "#999";
    ctx.font = "16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("区間を追加してください", canvas.width / 2, canvas.height / 2);
    return;
  }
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
  const scaleX = (val) => {
    return padding + (val - minVal) / (maxVal - minVal) * drawWidth;
  };
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padding, canvas.height - 30);
  ctx.lineTo(canvas.width - padding, canvas.height - 30);
  ctx.stroke();
  ctx.fillStyle = "#333";
  ctx.font = "12px sans-serif";
  ctx.textAlign = "center";
  const minTick = Math.floor(minVal);
  const maxTick = Math.ceil(maxVal);
  const tickRange = maxTick - minTick;
  let tickInterval = 1;
  if (tickRange > 100)
    tickInterval = 20;
  else if (tickRange > 50)
    tickInterval = 10;
  else if (tickRange > 20)
    tickInterval = 5;
  else if (tickRange > 10)
    tickInterval = 2;
  for (let val = Math.ceil(minVal / tickInterval) * tickInterval;val <= maxVal; val += tickInterval) {
    const x = scaleX(val);
    ctx.beginPath();
    ctx.moveTo(x, canvas.height - 30);
    ctx.lineTo(x, canvas.height - 25);
    ctx.stroke();
    ctx.fillText(val.toString(), x, canvas.height - 10);
  }
  intervals.forEach((interval, index) => {
    const y = 40 + index * (intervalHeight + spacing);
    const x1 = scaleX(interval.left);
    const x2 = scaleX(interval.right);
    if (selectedForSwap === index) {
      ctx.fillStyle = "rgba(33, 150, 243, 0.1)";
      ctx.fillRect(0, y, canvas.width, intervalHeight);
    }
    ctx.strokeStyle = selectedForSwap === index ? "#2196F3" : "#4CAF50";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x1, y + intervalHeight / 2);
    ctx.lineTo(x2, y + intervalHeight / 2);
    ctx.stroke();
    ctx.fillStyle = selectedForSwap === index ? "#2196F3" : "#4CAF50";
    ctx.beginPath();
    ctx.arc(x1, y + intervalHeight / 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x2, y + intervalHeight / 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#333";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`頂点 ${index}`, 10, y + 5);
    ctx.font = "11px sans-serif";
    ctx.fillStyle = "#666";
    ctx.fillText(`[${Math.round(interval.left)}, ${Math.round(interval.right)}]`, 10, y + 18);
  });
};
var getIntervalAtPosition = (canvas, x, y) => {
  if (intervals.length === 0)
    return null;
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
  const scaleX = (val) => {
    return padding + (val - minVal) / (maxVal - minVal) * drawWidth;
  };
  const intervalHeight = 30;
  const spacing = 10;
  for (let i = 0;i < intervals.length; i++) {
    const interval = intervals[i];
    if (!interval)
      continue;
    const yPos = 40 + i * (intervalHeight + spacing);
    const x1 = scaleX(interval.left);
    const x2 = scaleX(interval.right);
    const distLeft = Math.sqrt((x - x1) ** 2 + (y - (yPos + intervalHeight / 2)) ** 2);
    if (distLeft < 10) {
      return { interval, handle: "left", index: i };
    }
    const distRight = Math.sqrt((x - x2) ** 2 + (y - (yPos + intervalHeight / 2)) ** 2);
    if (distRight < 10) {
      return { interval, handle: "right", index: i };
    }
  }
  return null;
};
var getIntervalIndexAtPosition = (canvas, x, y) => {
  if (intervals.length === 0)
    return null;
  const intervalHeight = 30;
  const spacing = 10;
  for (let i = 0;i < intervals.length; i++) {
    const yPos = 40 + i * (intervalHeight + spacing);
    if (y >= yPos && y <= yPos + intervalHeight) {
      return i;
    }
  }
  return null;
};
var getValueFromX = (canvas, x) => {
  if (intervals.length === 0)
    return x;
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
var initUI = () => {
  const leftInput = document.getElementById("leftInput");
  const rightInput = document.getElementById("rightInput");
  const addButton = document.getElementById("addButton");
  const intervalList = document.getElementById("intervalList");
  const sortRightAscButton = document.getElementById("sortRightAscButton");
  const sortRightDescButton = document.getElementById("sortRightDescButton");
  const sortLeftAscButton = document.getElementById("sortLeftAscButton");
  const sortLeftDescButton = document.getElementById("sortLeftDescButton");
  const generateButton = document.getElementById("generateButton");
  const edgeListOutput = document.getElementById("edgeListOutput");
  const generateIntervalButton = document.getElementById("generateIntervalButton");
  const applyIntervalButton = document.getElementById("applyIntervalButton");
  const intervalOutput = document.getElementById("intervalOutput");
  const clearAllButton = document.getElementById("clearAllButton");
  const canvas = document.getElementById("intervalCanvas");
  const randomCountInput = document.getElementById("randomCount");
  const randomMinInput = document.getElementById("randomMin");
  const randomMaxInput = document.getElementById("randomMax");
  const randomButton = document.getElementById("randomButton");
  const allowContainmentCheckbox = document.getElementById("allowContainment");
  const maximalButton = document.getElementById("maximalButton");
  const removeIsolatedButton = document.getElementById("removeIsolatedButton");
  const updateIntervalList = () => {
    intervalList.innerHTML = "";
    intervals.forEach((interval, index) => {
      const item = document.createElement("div");
      item.className = "interval-item";
      item.draggable = true;
      item.dataset.index = index.toString();
      item.addEventListener("dragstart", (e) => {
        draggedIndex = index;
        item.style.opacity = "0.5";
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/html", item.innerHTML);
        }
      });
      item.addEventListener("dragend", () => {
        item.style.opacity = "1";
        draggedIndex = null;
      });
      item.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (e.dataTransfer) {
          e.dataTransfer.dropEffect = "move";
        }
        item.style.borderTop = "2px solid #2196F3";
      });
      item.addEventListener("dragleave", () => {
        item.style.borderTop = "";
      });
      item.addEventListener("drop", (e) => {
        e.preventDefault();
        item.style.borderTop = "";
        if (draggedIndex !== null && draggedIndex !== index) {
          const draggedInterval = intervals[draggedIndex];
          if (draggedInterval) {
            intervals.splice(draggedIndex, 1);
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
  sortRightAscButton.addEventListener("click", () => {
    sortIntervals("right", true);
    updateIntervalList();
    drawIntervals(canvas);
  });
  sortRightDescButton.addEventListener("click", () => {
    sortIntervals("right", false);
    updateIntervalList();
    drawIntervals(canvas);
  });
  sortLeftAscButton.addEventListener("click", () => {
    sortIntervals("left", true);
    updateIntervalList();
    drawIntervals(canvas);
  });
  sortLeftDescButton.addEventListener("click", () => {
    sortIntervals("left", false);
    updateIntervalList();
    drawIntervals(canvas);
  });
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
  maximalButton.addEventListener("click", () => {
    keepMaximalIntervals();
    updateIntervalList();
    drawIntervals(canvas);
  });
  removeIsolatedButton.addEventListener("click", () => {
    removeIsolatedIntervals();
    updateIntervalList();
    drawIntervals(canvas);
  });
  clearAllButton.addEventListener("click", () => {
    intervals = [];
    updateIntervalList();
    drawIntervals(canvas);
  });
  generateButton.addEventListener("click", () => {
    const edges = generateEdgeList();
    edgeListOutput.value = edgeListToString(edges);
  });
  generateIntervalButton.addEventListener("click", () => {
    intervalOutput.value = intervalsToString();
  });
  applyIntervalButton.addEventListener("click", () => {
    if (parseIntervalsFromString(intervalOutput.value)) {
      updateIntervalList();
      drawIntervals(canvas);
    }
  });
  let isDragging = false;
  canvas.addEventListener("mousedown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const hit = getIntervalAtPosition(canvas, x, y);
    if (e.shiftKey) {
      const clickedIndex = getIntervalIndexAtPosition(canvas, x, y);
      if (clickedIndex !== null) {
        if (selectedForSwap === null) {
          selectedForSwap = clickedIndex;
        } else if (selectedForSwap === clickedIndex) {
          selectedForSwap = null;
        } else {
          swapIntervals(selectedForSwap, clickedIndex);
          selectedForSwap = null;
          updateIntervalList();
        }
        drawIntervals(canvas);
      }
      return;
    }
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
  drawIntervals(canvas);
};
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initUI);
} else {
  initUI();
}
