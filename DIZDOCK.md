# DIZDOCK v2.0 - Beresta UX Enhancement Plan
*На основе анализа Figma UX 2026*

**Дата создания:** 2026-02-06
**Статус:** В разработке
**Цель:** Довести Beresta до уровня Figma по UX и функциональности

---

## 🎯 PHASE 1: Figma-inspired UX Improvements (Приоритет HIGH)

### 1.1 Snap to Guides (Привязка к направляющим) ✅ ЗАВЕРШЕНО
**Время:** ~2-3 часа
**Описание:** Элементы автоматически "прилипают" к guides при перемещении (как в Figma)

**Задачи:**
- [x] Добавить `snapToGuides: boolean` в CanvasState
- [x] Создать функцию `findNearestGuide(position, guides, threshold)` в utils
- [x] Интегрировать snap в useElementDrag hook
- [x] Интегрировать snap в Arrow Keys перемещение
- [x] Добавить визуальную индикацию при snap (тонкая красная линия)
- [x] Добавить toggle кнопку в toolbar
- [x] Добавить keyboard shortcut (Ctrl+Shift+;)
- [x] Threshold distance: 5px на canvas (независимо от zoom)

**Критерии готовности:**
- ✅ Элементы прилипают к guides при drag
- ✅ Элементы прилипают при Arrow Keys движении
- ✅ Визуальная индикация snap момента
- ✅ Toggle работает из UI и keyboard

---

### 1.2 Auto-measurements (Автоматические измерения) ✅ ЗАВЕРШЕНО
**Время:** ~4-5 часов
**Описание:** Показ расстояний между элементами при hover (как Dev Mode в Figma)

**Задачи:**
- [x] Создать компонент Measurements.tsx
- [x] Detect hover над элементом с Alt зажатым
- [x] Вычислить расстояния до ближайших элементов (top, right, bottom, left)
- [x] Рендерить measurement lines с размерами
- [x] Показывать размеры самого элемента (width x height)
- [x] Красные линии для measurements
- [x] Шрифт monospace для чисел
- [x] Поддержка zoom scaling

---

### 1.3 Smart Selection (Умное выделение) ✅ ЗАВЕРШЕНО
**Время:** ~3-4 часа
**Описание:** Ctrl+Click для выделения всех похожих элементов

**Задачи:**
- [x] Добавить Ctrl+Click handler в Canvas
- [x] Функция `findSimilarElements(element)` - поиск по:
  - Тип элемента (rectangle, ellipse, text и т.д.)
  - Размер (±10% tolerance)
  - Цвет fills (exact match)
  - Stroke (exact match)
- [x] Выделить все найденные элементы
- [x] Показать toast с количеством найденных
- [x] Alt+Ctrl+Click - выделение по цвету только
- [x] Shift+Ctrl+Click - добавить к текущему выделению
- [x] Ignore locked elements
- [x] Keyboard shortcut hints в UI (справка)

---

### 1.4 Mini-map для навигации
**Время:** ~4-5 часов
**Описание:** Миниатюра canvas в углу экрана для быстрой навигации

**Задачи:**
- [ ] Создать компонент MiniMap.tsx
- [ ] Рендерить миниатюру всего canvas (масштаб 10:1)
- [ ] Показать viewport rectangle (текущая видимая область)
- [ ] Drag viewport rectangle для перемещения
- [ ] Click на minimap для перехода
- [ ] Toggle кнопка для показа/скрытия
- [ ] Позиция: bottom-right, 200x150px
- [ ] Semi-transparent background

---

### 1.5 Design Tokens / Variables
**Время:** ~6-8 часов
**Описание:** Система переменных для colors, spacing, typography

**Задачи:**
- [ ] Создать типы Variable (color, number, string)
- [ ] VariablesPanel компонент для управления
- [ ] Хранение variables в store
- [ ] Привязка fills/strokes к variables
- [ ] Привязка spacing/dimensions к variables
- [ ] Update всех элементов при изменении variable
- [ ] Export variables в JSON/CSS
- [ ] Import variables

---

## 🚀 PHASE 2: Advanced Effects (Phase 6 continuation)

### 2.1 Background Blur (Backdrop Filter)
**Время:** ~3-4 часа
**Описание:** Размытие фона за полупрозрачным элементом

**Задачи:**
- [ ] Добавить `backgroundBlur` в effects
- [ ] Использовать Konva filters
- [ ] UI controls в Effects панели
- [ ] Slider для blur radius (0-100)
- [ ] Preview в реальном времени

---

### 2.2 Multiple Drop Shadows
**Время:** ~2-3 часа
**Описание:** До 8 внешних теней на один элемент

**Задачи:**
- [ ] Изменить `effects` на массив shadows
- [ ] UI для добавления/удаления shadows
- [ ] Stacking order для shadows
- [ ] Each shadow: offsetX, offsetY, blur, spread, color, opacity

---

### 2.3 Noise Effects
**Время:** ~3-4 часа
**Описание:** Добавление текстурного шума

**Задачи:**
- [ ] Noise generator функция
- [ ] Noise types: gaussian, uniform, perlin
- [ ] Intensity slider (0-100%)
- [ ] Apply как overlay на fills

---

## 📊 PHASE 3: Dev Mode Foundation

### 3.1 Dev Mode Toggle
**Время:** ~2 часа
**Описание:** Переключение в режим разработчика

**Задачи:**
- [ ] DevMode boolean в state
- [ ] Toggle кнопка в toolbar
- [ ] Keyboard shortcut (Shift+D)
- [ ] Изменение UI в dev mode (read-only canvas)

---

### 3.2 CSS Code Generation
**Время:** ~6-8 часов
**Описание:** Генерация CSS кода для выбранного элемента

**Задачи:**
- [ ] CodePanel компонент
- [ ] Generate CSS для:
  - Layout (width, height, position)
  - Colors (background, border)
  - Typography (font-family, size, weight, line-height)
  - Effects (box-shadow, border-radius)
  - Transforms (rotate, scale)
- [ ] Copy to clipboard кнопка
- [ ] Syntax highlighting
- [ ] CSS variables support

---

### 3.3 Export Settings (Multi-scale)
**Время:** ~5-6 часов
**Описание:** Экспорт в разных масштабах

**Задачи:**
- [ ] ExportPanel компонент
- [ ] Mark element for export
- [ ] Multiple scales: @0.5x, @1x, @2x, @3x, @4x
- [ ] Format selection: PNG, JPG, SVG, PDF
- [ ] Export presets: iOS, Android, Web
- [ ] Batch export всех marked elements
- [ ] Suffix naming (@2x, @3x)

---

## 🎨 PHASE 4: Advanced Vector Tools

### 4.1 Variable Width Strokes
**Время:** ~8-10 часов
**Описание:** Изменяемая толщина вдоль пути

**Задачи:**
- [ ] Width points на path
- [ ] UI для редактирования width points
- [ ] Interpolation между points
- [ ] Width profiles (presets)
- [ ] Visual feedback при editing

---

### 4.2 Shape Builder Tool
**Время:** ~6-8 часов
**Описание:** Интерактивное создание форм

**Задачи:**
- [ ] Shape Builder mode
- [ ] Click для merge shapes
- [ ] Alt+Click для subtract
- [ ] Preview merged result
- [ ] Apply и создание нового shape

---

## 📈 Progress Tracking

**Общий прогресс:** 8/25 задач (32%)
**Текущая фаза:** Phase 2 - Advanced Effects
**Текущая задача:** 2.3 Noise Effects (NEXT)
**Завершено:**
- 1.1 Snap to Guides ✅
- 1.2 Auto-measurements ✅
- 1.3 Smart Selection ✅
- 1.5 Design Tokens / Variables ✅
- 2.1 Background Blur ✅
- 2.2 Multiple Drop Shadows ✅
- 3.1 Context Menu ✅
- 3.2 CSS Code Generation ✅

---

## 🎯 Приоритеты (что делать первым):

1. **Snap to Guides** - критично для UX, быстро реализуется
2. **Auto-measurements** - Dev Mode фича, очень полезная
3. **Smart Selection** - продуктивность работы
4. **Multiple Drop Shadows** - простая, но эффектная фича
5. **Background Blur** - визуально впечатляющая
6. **Mini-map** - навигация в больших проектах
7. **Design Tokens** - foundation для design systems
8. **CSS Code Generation** - Dev Mode core
9. **Variable Width Strokes** - продвинутая векторная работа
10. **Export Settings** - production ready

---

## 📝 Заметки по реализации

### Snap to Guides - детали:
- Threshold: 5px в canvas coordinates
- Snap priority: guides > grid > nothing
- Visual feedback: красная тонкая линия на 100ms
- Snap работает для: drag, arrow keys, resize
- Учитывать края элемента (left, right, top, bottom, center)

### Auto-measurements - детали:
- Trigger: Alt + Hover над элементом
- Показывать расстояния до 4 ближайших элементов
- Red lines (#FF0000) толщина 1px
- Размеры в пикселях (без дробной части)
- Font: 'Monaco', 'Courier New', monospace, 11px
- Background для текста: white с padding 2px

### Design Tokens - структура:
```typescript
interface Variable {
  id: string
  name: string
  type: 'color' | 'number' | 'string'
  value: any
  description?: string
}

interface ColorVariable extends Variable {
  type: 'color'
  value: string // hex color
}

interface NumberVariable extends Variable {
  type: 'number'
  value: number
  unit?: 'px' | 'rem' | '%'
}
```

---

## 🔄 Changelog

**2026-02-06** - Создан DIZDOCK v2.0 на основе анализа Figma UX
**2026-02-06** - Архивирован DIZDOCK v1.0 в docs/archive/
