import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  listAvailable,
  borrowItem,
  returnItem,
  addItem,
  removeItem,
} from "../domain/borrowRules";

const USER_ID = "ก้อง";

const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement)) throw new Error('ไม่พบ <ul id="equipment-list">');
if (!(summary instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="summary">');
if (!(message instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="message">');
if (!(form instanceof HTMLFormElement)) throw new Error('ไม่พบ <form id="add-form">');
if (!(input instanceof HTMLInputElement)) throw new Error('ไม่พบ <input id="new-name">');

let items: Equipment[] = loadItems();

const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

const render = (current: readonly Equipment[]): void => {
  const availableCount = listAvailable(current).length;
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableCount}`;

  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");

    const span = document.createElement("span");
    const statusText =
      item.status === "available" ? "ว่าง" : `${item.borrowedBy ?? ""}ยืม`;
    span.textContent = `${item.name} · ${statusText}`;

    const toggleBtn = document.createElement("button");
    toggleBtn.dataset.id = String(item.id);
    if (item.status === "available") {
      toggleBtn.dataset.action = "borrow";
      toggleBtn.textContent = "ยืม";
    } else {
      toggleBtn.dataset.action = "return";
      toggleBtn.textContent = "คืน";
    }

    const removeBtn = document.createElement("button");
    removeBtn.dataset.id = String(item.id);
    removeBtn.dataset.action = "remove";
    removeBtn.textContent = "ลบ";

    li.append(span, toggleBtn, removeBtn);
    list.append(li);
  }
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, input.value);
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");