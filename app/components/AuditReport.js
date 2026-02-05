"use client";

import React from "react";
import {
  FiFileText,
  FiCheckCircle,
  FiAward,
  FiEye,
  FiTool,
  FiSearch,
  FiShoppingCart,
  FiMessageSquare,
  FiTrendingUp,
  FiSave,
} from "react-icons/fi";

function statusIcon(status) {
  return status === "error" ? "✗" : status === "warning" ? "⚠" : "✓";
}
function statusColor(status) {
  return status === "error"
    ? "text-red-500"
    : status === "warning"
    ? "text-amber-500"
    : "text-green-500";
}

const actionPlanLabels = {
  mustFix: {
    text: "СПЕШНО",
    bgClass: "bg-red-100",
    textClass: "text-red-800",
    iconClass: "text-red-500",
    title: "Задължително за поправяне (Висок приоритет)",
  },
  shouldFix: {
    text: "ВАЖНО",
    bgClass: "bg-amber-100",
    textClass: "text-amber-800",
    iconClass: "text-amber-500",
    title: "Препоръчително (Среден приоритет)",
  },
  growthIdeas: {
    text: "РАСТЕЖ",
    bgClass: "bg-green-100",
    textClass: "text-green-800",
    iconClass: "text-green-500",
    title: "Идеи за развитие",
  },
};

export default function AuditReport({ auditData, onSave, saving, saveStatus }) {
  if (!auditData) return null;

  const {
    header = {},
    summary = {},
    design = [],
    seoTechnical = [],
    seoBasics = [],
    ux = [],
    contentTrust = { contentIssues: [], trustSignals: [] },
    actionPlan = { mustFix: [], shouldFix: [], growthIdeas: [] },
    services = [],
  } = auditData;

  return (
    <div id="audit-wrapper" className="bg-white shadow-2xl rounded-lg overflow-hidden">
      <div className="bg-gradient-to-r from-neutral-950 to-neutral-800 text-white md:px-12 px-4 py-10">
        <div className="flex justify-between items-start">
          <div>
            <div className="mb-6 w-32 h-32 bg-black/40 backdrop-blur-sm rounded-lg flex items-center justify-center border-2 border-white/20">
              <span className="text-4xl text-white/80">A</span>
            </div>
            <div className="space-y-1 text-slate-200">
              <p>{header.analystName}</p>
              <p>{header.analystEmail}</p>
              <p>{header.analystWebsite}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-slate-300 mb-6">Дата: {header.date}</p>
            <div className="space-y-1">
              <p>{header.businessName}</p>
              <p className="text-slate-300">{header.ownerName}</p>
              <p>{header.website}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="md:px-12 px-4 py-8 border-b border-slate-200">
        <p className="text-slate-700 leading-relaxed mb-4">
          Този одит показва <strong>къде губите потенциални клиенти и приходи</strong> и какви конкретни подобрения ще имат най-голям ефект.
        </p>
        <p className="text-slate-700 leading-relaxed mb-4">
          Подобен одит обикновено струва <strong>200–300€</strong>, но го предоставяме безплатно като първа стъпка към по-добро онлайн представяне.
        </p>
        <p className="text-slate-600 text-sm italic">
          Анализът е направен специално за {header.website} и не е автоматичен шаблон.
        </p>
      </div>

      <div className="md:px-12 px-4 py-10 bg-slate-50">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center">
            <FiFileText className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-slate-900 uppercase tracking-wider">Обобщение на одита</h2>
        </div>
        <div className="space-y-4 text-slate-700 leading-relaxed">
          <p><strong>Тип на сайта:</strong> {summary.siteType}</p>
          <p><strong>Целева аудитория:</strong> {summary.audience}</p>
          <div className="mt-6 grid md:grid-cols-3 grid-cols-1 gap-4">
            {summary?.scores?.map((score, i) => (
              <div key={i} className="bg-white border-2 border-slate-200 rounded-xl p-4 text-center">
                <div className="text-2xl font-semibold text-slate-900 mb-1">{score.value}</div>
                <div className="text-sm text-slate-600">{score.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <p className="text-slate-900 font-semibold mb-3">Топ 3 Бързи Подобрения:</p>
            <ul className="space-y-2">
              {summary?.topImprovements?.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-700">
                  <FiCheckCircle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 bg-green-50 border-l-4 border-green-600 p-4 rounded">
            <p className="text-slate-900 font-semibold mb-2">Очакван ефект при имплементация:</p>
            <ul className="text-slate-700 text-sm space-y-1">
              {summary?.expectedEffect?.map((item, i) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="md:px-12 px-4 py-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center">
            <FiEye className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-slate-900 uppercase tracking-wider">Дизайн и Брандиране</h2>
            <p className="text-sm text-slate-500">Средно ниво • влияе върху доверието и конверсиите</p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {design?.map((item, i) => (
            <div key={i} className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="font-semibold text-slate-900 mb-1">{item.issue}</div>
              <div className="text-slate-600 text-sm">{item.problem}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="md:px-12 px-4 py-10 bg-slate-50">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center">
            <FiTool className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-slate-900 uppercase tracking-wider">Техническо SEO и Производителност</h2>
            <p className="text-sm text-slate-500">Критично ниво • определя откриваемостта</p>
          </div>
        </div>
        <div className="bg-white border-2 border-slate-200 rounded-xl p-6">
          <div className="grid md:grid-cols-2 grid-cols-1 gap-4">
            {seoTechnical?.map((item, i) => (
              <div key={i}>
                <div className="flex items-center gap-2 mb-2">
                  <span className={statusColor(item.status)}>{statusIcon(item.status)}</span>
                  <span className="font-semibold text-slate-900">{item.label}</span>
                </div>
                <p className="text-slate-700 text-sm">{item.value}</p>
                {item.note && <p className="text-slate-600 text-xs mt-1">{item.note}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="md:px-12 px-4 py-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center">
            <FiSearch className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-slate-900 uppercase tracking-wider">SEO Основи</h2>
            <p className="text-sm text-slate-500">Средно ниво • определя видимостта</p>
          </div>
        </div>
        <div className="space-y-3">
          {seoBasics?.map((item, i) => (
            <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <span className={statusColor(item.status)}>{statusIcon(item.status)}</span>
              <span className="text-slate-700">{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="md:px-12 px-4 py-10 bg-slate-50">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center">
            <FiShoppingCart className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-slate-900 uppercase tracking-wider">Конверсия и Потребителско Изживяване</h2>
            <p className="text-sm text-slate-500">Критично • директно влияе върху продажбите</p>
          </div>
        </div>
        <div className="space-y-4">
          {ux?.map((item, i) => (
            <div key={i} className="p-4 bg-white border border-slate-200 rounded-lg">
              <div className="font-semibold text-slate-900 mb-1">{item.title}</div>
              <div className="text-slate-700 text-sm">{item.issue}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="md:px-12 px-4 py-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center">
            <FiMessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-slate-900 uppercase tracking-wider">Съдържание и Доверие</h2>
            <p className="text-sm text-slate-500">Средно ниво • представяне и доверие</p>
          </div>
        </div>
        <div className="space-y-6">
          <div>
            <p className="text-slate-900 font-semibold mb-3">Проблеми със съдържанието:</p>
            <div className="grid md:grid-cols-2 gap-3">
              {contentTrust?.contentIssues?.map((item, i) => (
                <div key={i} className="flex items-start gap-2 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-red-500 mt-0.5">✗</span>
                  <span className="text-slate-700 text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-slate-900 font-semibold mb-3">Сигнали за доверие:</p>
            <div className="grid md:grid-cols-2 gap-3">
              {contentTrust?.trustSignals?.map((item, i) => (
                <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                  <span className="text-slate-700 text-sm">{item.label}</span>
                  <span className={item.status ? "text-green-500" : "text-red-500"}>{item.status ? "✓" : "✗"}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="md:px-12 px-4 py-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center">
            <FiTrendingUp className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-slate-900 uppercase tracking-wider">План за Действие</h2>
        </div>
        <div className="space-y-6">
          {Object.entries(actionPlan ?? {}).map(([key, items]) => {
            const label = actionPlanLabels[key];
            if (!label || !Array.isArray(items)) return null;
            return (
              <div key={key}>
                <div className="flex items-center gap-2 mb-4">
                  <span className={`px-3 py-1 ${label.bgClass} ${label.textClass} rounded-full text-sm font-semibold`}>
                    {label.text}
                  </span>
                  <h3 className="text-slate-900 font-semibold">{label.title}</h3>
                </div>
                <ul className="space-y-2">
                  {items?.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-700">
                      <FiCheckCircle className={`w-5 h-5 ${label.iconClass} mt-0.5 flex-shrink-0`} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <div className="md:px-12 px-4 py-10 bg-slate-50">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center">
            <FiAward className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-slate-900 uppercase tracking-wider">Как AppStetic може да ви помогне</h2>
        </div>
        <div className="space-y-4">
          {services?.map((item, i) => (
            <div key={i} className="p-4 bg-white border-2 border-slate-200 rounded-xl hover:border-slate-900 transition-colors">
              <div className="font-semibold text-slate-900 mb-2">{item.title}</div>
              <div className="text-slate-700 text-sm">{item.description}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-neutral-900 text-neutral-300 text-center md:px-12 px-4 py-6">
        <p className="text-sm mb-4">
          {header.analystWebsite} • {header.analystEmail}
        </p>
        {onSave && (
          <div className="flex flex-col items-center gap-3">
            <button
              onClick={onSave}
              disabled={saving}
              className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                saving
                  ? "bg-neutral-700 text-neutral-400 cursor-not-allowed"
                  : saveStatus === "success"
                  ? "bg-green-600 hover:bg-green-700 text-white cursor-pointer"
                  : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
              }`}
            >
              <FiSave className="w-5 h-5" />
              {saving ? "Saving..." : saveStatus === "success" ? "✓ Saved!" : "Save to local (JSON)"}
            </button>
            {saveStatus === "success" && <span className="text-green-400 text-sm">Saved. Redirecting...</span>}
            {saveStatus === "error" && <span className="text-red-400 text-sm">Failed to save.</span>}
          </div>
        )}
      </div>
    </div>
  );
}
