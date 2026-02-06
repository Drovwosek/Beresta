# Beresta: Прогресс разработки

**Последнее обновление:** 2026-02-04
**Текущая фаза:** MVP ЗАВЕРШЁН ✅

---

## Завершённые фазы

### ✅ PHASE 0-1 (Векторная мощь) - ЗАВЕРШЕНА
- Pen Tool, Add/Delete Anchor Points, Convert Point, Bend Tool
- Boolean Operations (Union, Subtract, Intersect, Exclude, Flatten)
- Masks (Use as Mask, Show/Hide/Edit)
- Image Fill, SVG Import/Export
- Arc Tool, Inner Shadow UI

### ✅ PHASE 2-3 (Компоненты и стили) - ЗАВЕРШЕНА
- Components: Create, Instance, Detach, Reset, Swap
- Styles: Color, Text, Effect styles с панелью управления
- Copy/Paste Styles (Ctrl+Alt+C/V)
- Keyboard shortcuts: Ctrl+Alt+K, Ctrl+Shift+K

### ✅ PHASE 4-5 (Прототипирование и Варианты) - ЗАВЕРШЕНА
- Prototype Mode с визуальными связями
- Interactions: On Click, On Hover, On Press, Mouse Enter/Leave, After Delay
- Actions: Navigate To, Back, Open Overlay, Close Overlay, Open Link, Scroll To
- Transitions: Instant, Dissolve, Smart Animate, Move In/Out, Push, Slide
- Present Mode для просмотра прототипов
- Component Sets с вариантами
- Variant Properties (State, Size, Type)
- Auto Layout (direction, gap, padding, wrap, stacking order)
- Component Properties (Boolean, Text, Instance Swap, Variant)

### ✅ PHASE 2-3 (Адаптивность) - ЗАВЕРШЕНА
- Constraints система (Left, Right, Left & Right, Center, Scale)
- Constraints визуализация в UI
- Layout Grids (Grid, Columns, Rows)
- Multiple Grids поддержка
- Grid UI редактор (цвет, прозрачность, настройки)

---

## Текущий статус

### Phase 2-3: Адаптивность
**Статус:** ✅ ЗАВЕРШЕНА

#### Auto Layout ✅
- [x] **Enable/Disable Auto Layout** - включение/отключение на фреймах
- [x] **Direction** - horizontal/vertical
- [x] **Gap** - расстояние между элементами
- [x] **Padding** - внутренние отступы (top, right, bottom, left)
- [x] **Primary Axis Alignment** - Packed, Space between, Space around
- [x] **Counter Axis Alignment** - Start, Center, End, Stretch
- [x] **Wrap** - автоматический перенос элементов
- [x] **Stacking Order** - First on top / Last on top

#### Constraints ✅
- [x] **Horizontal Constraints** - Left, Right, Left & Right, Center, Scale
- [x] **Vertical Constraints** - Top, Bottom, Top & Bottom, Center, Scale
- [x] **Constraints Visualization** - визуальный индикатор в UI

#### Layout Grids ✅
- [x] **Grid** - квадратная сетка с настраиваемым размером
- [x] **Columns** - система колонок (count, gutter, margin)
- [x] **Rows** - система строк (count, gutter, margin)
- [x] **Multiple Grids** - несколько сеток одновременно
- [x] **Grid UI** - редактор настроек (цвет, прозрачность, visibility toggle)

---

## Чеклист Phase 0-1 - ✅ ЗАВЕРШЁН

### Месяцы 0-4: MVP - Базовый редактор
- [x] Rectangle Tool
- [x] Ellipse Tool
- [x] Line Tool
- [x] Polygon Tool
- [x] Star Tool
- [x] Text Tool
- [x] Frame Tool + Presets
- [x] Clip Content (обрезка по границам фрейма)
- [x] Group Elements
- [x] Layers Panel
- [x] Solid Fill
- [x] Linear Gradient
- [x] Radial Gradient
- [x] Multiple Fills
- [x] Dashed Stroke
- [x] Drop Shadow
- [x] Layer Blur
- [x] Blend Modes (19 режимов: Normal, Darken, Multiply, Color Burn, Lighten, Screen, Color Dodge, Add, Overlay, Soft Light, Hard Light, Difference, Exclusion, Hue, Saturation, Color, Luminosity)
- [x] Alignment Tools
- [x] Distribute Spacing
- [x] Import Images (PNG/JPG)
- [x] Export to PNG/JPG

### Месяцы 4-8: Векторная мощь
- [x] Pen Tool (Bezier curves)
- [x] Add/Delete Anchor Points
- [x] Convert Point (corner ↔ smooth)
- [x] Bend Tool
- [x] Mirror Handles
- [x] Inner Shadow UI
- [x] Arc Tool
- [x] Boolean Union
- [x] Boolean Subtract
- [x] Boolean Intersect
- [x] Boolean Exclude
- [x] Flatten Selection
- [x] Masks - Use as Mask
- [x] Masks - Show/Hide/Edit
- [x] Image Fill
- [x] SVG Import
- [x] SVG Export

---

## Архитектура проекта

### Store (Zustand с Immer)
Разделён на слайсы по доменам:
- `slices/core.ts` - базовое состояние
- `slices/elements.ts` - CRUD элементов
- `slices/selection.ts` - выделение
- `slices/alignment.ts` - выравнивание
- `slices/canvas.ts` - zoom, pan, grid
- `slices/frame.ts` - фреймы, drag-drop
- `slices/path.ts` - Pen Tool
- `slices/boolean.ts` - булевы операции
- `slices/masks.ts` - маски
- `slices/components.ts` - компоненты
- `slices/variants.ts` - варианты
- `slices/styles.ts` - сохранённые стили
- `slices/layout.ts` - Auto Layout + Constraints
- `slices/prototype.ts` - прототипирование
- `slices/comments.ts` - комментарии и аннотации
- `slices/history.ts` - история версий и автосохранение

### Рендереры (оптимизированы)
Все рендереры используют:
- `useMemo` для вычисляемых значений
- `useCallback` для обработчиков
- `useElementDrag` хук для drag-drop
- `getGlobalCompositeOperation` из `lib/blendMode.ts`

### RightPanel (разделён на компоненты)
- `RightPanel/Section.tsx` - секция панели
- `RightPanel/PropertyInput.tsx` - ввод свойств
- `RightPanel/BooleanToolbar.tsx` - булевы операции
- `RightPanel/ComponentToolbar.tsx` - компоненты
- `RightPanel/StrokeEditor.tsx` - редактор обводки

---

## История коммитов

### Phase 6+: Продвинутые фичи
- `c8ff035` - Добавить Autosave и Version History
- `2d72677` - Добавить систему комментариев и аннотаций

### Рефакторинг
- `4f127d1` - Рефакторинг: оптимизация рендереров и структуры кода

### Phase 2-3: Адаптивность
- `918c32c` - Добавить Constraints и Layout Grids

### Phase 4-5: Прототипирование и Варианты
- `74d7c01` - Добавить Phase 4-5: Прототипирование и Варианты

### Phase 0-1: Векторная мощь
- `0af814e` - Добавить Boolean Operations, Masks, SVG и улучшения
- `4019ae0` - Добавить Arc Tool (инструмент дуги)
- `e3ee9f8` - Добавить Inner Shadow UI редактор
- `2dc227f` - Исправить TypeScript ошибки и обновить типизацию
- `6f15e0d` - Добавить Bend Tool для преобразования прямых segments в кривые
- `6f7d24f` - Добавить Convert Point (corner ↔ smooth) через double-click
- `f6f5f3b` - Добавить Add/Delete Anchor Points для Pen Tool

---

## Следующие шаги (Phase 6+)

### Возможные улучшения
- [ ] Vector Networks (сложная фича)
- [x] Pattern Fill ✅
- [x] Advanced Text ✅ (списки, стили абзацев, регистр, декорации)
- [x] Комментарии и аннотации ✅
- [x] Version History ✅
- [x] All Blend Modes ✅ (19 режимов наложения)
- [ ] Real-time Collaboration

---

### ✅ Pattern Fill - ЗАВЕРШЕНА
- Pattern Fill с 7 предустановленными паттернами
- UI редактор паттернов (тип, цвета, масштаб, поворот, прозрачность)
- Предпросмотр паттерна в реальном времени

### ✅ Advanced Text - ЗАВЕРШЕНА
- Стили текста: курсив, подчёркивание, зачёркивание
- Регистр текста: обычный, верхний, нижний, каждое слово
- Списки: маркированные (•), нумерованные (1. 2. 3.)
- Отступы абзацев и красная строка
- Поддержка параграфов с межабзацным интервалом

### ✅ Комментарии и аннотации - ЗАВЕРШЕНА
- Инструмент Comment (C) для добавления комментариев на canvas
- CommentMarkers - визуальные маркеры на canvas с нумерацией
- CommentsPanel - панель управления комментариями
- Фильтры: Все / Открытые / Решённые
- Создание, редактирование, удаление комментариев
- Ответы (replies) на комментарии
- Решение/переоткрытие комментариев
- Относительное время ("5 мин. назад", "2 ч. назад")
- Цветовая индикация статуса (зелёный = решён, оранжевый = открыт, синий = выбран)
- Масштабирование маркеров с учётом зума canvas

### ✅ Version History (Autosave) - ЗАВЕРШЕНА
- Автоматическое сохранение каждые 30 секунд в localStorage
- AutosaveIndicator - индикатор статуса (правый верхний угол)
- VersionHistoryPanel - панель управления версиями
- Хранение до 20 последних версий
- Создание именованных версий (v1.0, Final и т.д.)
- Восстановление к предыдущим версиям
- Редактирование названий и описаний версий
- Удаление автосохранённых версий
- Сохранение при закрытии вкладки (beforeunload)
- Кнопка включения/выключения автосохранения

### ✅ All Blend Modes - ЗАВЕРШЕНА
- 19 режимов наложения (полный набор Canvas API)
- **Darken Modes:** Darken, Multiply, Color Burn
- **Lighten Modes:** Lighten, Screen, Color Dodge, Add (Linear Dodge)
- **Contrast Modes:** Overlay, Soft Light, Hard Light
- **Inversion Modes:** Difference, Exclusion
- **Component Modes:** Hue, Saturation, Color, Luminosity
- UI с группировкой режимов в dropdown (optgroup)

### ✅ Zoom Keyboard Shortcuts - ЗАВЕРШЕНА
- Ctrl/Cmd + = или + : Zoom In (увеличить)
- Ctrl/Cmd + - : Zoom Out (уменьшить)
- Ctrl/Cmd + 0 : Reset zoom to 100% (сбросить масштаб)
- Ctrl/Cmd + Shift + 0 : Zoom to 50%
- Ctrl/Cmd + Shift + 1 : Zoom to 200%
- Ctrl/Cmd + ' : Toggle Grid (переключить сетку)

### ✅ Arrow Keys для перемещения элементов - ЗАВЕРШЕНА
- Arrow Keys (←↑→↓): Перемещение выбранных элементов на 1px
- Shift + Arrow Keys: Перемещение на 10px
- Работает для всех выбранных элементов (кроме locked)
- Не работает при редактировании пути (activePathId или selectedAnchorIndex)

### ✅ Show/Hide UI Panels (Fullscreen Canvas) - ЗАВЕРШЕНА
- Ctrl/Cmd + \: Показать/скрыть все UI панели
- Скрывает LeftPanel, RightPanel, BottomToolbar для fullscreen canvas
- Комментарии и Version History панели также скрываются
- Состояние `uiVisible` в CanvasState

---

## Заметки

- Все основные фазы MVP завершены
- Vector Networks отложено как сложная фича для Phase 6
- Pattern Fill реализован (7 паттернов: полосы, точки, сетка, шахматная доска, перекрёстная штриховка)
- Constraints работают для дочерних элементов внутри фреймов
- Layout Grids поддерживают множественные сетки на одном фрейме

### ✅ Individual Corner Radius - ЗАВЕРШЕНА
- UI контроль для радиуса углов (rectangle и frame)
- Uniform mode: общий радиус для всех углов (slider + number input)
- Independent mode: отдельный контроль для каждого угла (topLeft, topRight, bottomLeft, bottomRight)
- Переключатель между режимами
- CornerRadius уже поддерживался в типах, но не было UI

### ✅ Flip Horizontal/Vertical - ЗАВЕРШЕНА
- Добавлены свойства scaleX и scaleY в BaseElement
- Кнопки "Flip H" и "Flip V" в секции Position
- Работает для всех элементов (rectangle, ellipse, image, text, и т.д.)
- scaleX: -1 для flip horizontal, scaleY: -1 для flip vertical
- Применяется в всех рендерерах через Konva scaleX/scaleY props

### ✅ Copy/Paste Elements - ЗАВЕРШЕНА
- Ctrl/Cmd + C: Копирование выбранных элементов в буфер обмена
- Ctrl/Cmd + V: Вставка элементов из буфера обмена со смещением (+ 20px по X и Y)
- Ctrl/Cmd + D: Duplicate выбранных элементов (работает для множественного выбора)
- Поддержка копирования/вставки/дублирования нескольких элементов одновременно
- Автоматическое выделение вставленных/дублированных элементов
- Добавлен clipboard в CanvasState для хранения скопированных элементов
- Отличается от Ctrl+Alt+C/V (Copy/Paste Styles)

### ✅ Layer Rename - ЗАВЕРШЕНА
- Double-click на имени слоя в Layers Panel для редактирования
- F2: Быстрое переименование выбранного элемента (стандартный shortcut)
- Inline редактирование с input полем
- Enter для сохранения изменений
- Escape для отмены редактирования
- Blur (потеря фокуса) автоматически сохраняет изменения
- Работает для всех элементов в Layers Panel
- CustomEvent для триггера rename mode из keyboard shortcuts

### ✅ Lock Aspect Ratio - ЗАВЕРШЕНА
- Кнопка блокировки пропорций между Width и Height в Position секции
- Иконка Link (заблокировано) / Link2Off (разблокировано)
- При lockAspectRatio=true изменение ширины автоматически изменяет высоту пропорционально
- При lockAspectRatio=true изменение высоты автоматически изменяет ширину пропорционально
- По умолчанию lockAspectRatio=false для всех элементов, кроме изображений
- Изображения создаются с lockAspectRatio=true для сохранения оригинальных пропорций
- Свойство lockAspectRatio добавлено в BaseElement

### ✅ Angular & Diamond Gradients (Phase 6) - ЗАВЕРШЕНА
- **Angular Gradient (Конический градиент)** - градиент вращается вокруг центра по окружности
- **Diamond Gradient (Ромбовидный градиент)** - градиент распространяется от центра в форме ромба (manhattan distance)
- Добавлены типы AngularGradientFill и DiamondGradientFill
- UI редакторы в GradientEditor с настройками:
  - Angular: centerX, centerY, starting angle (0-360°), gradient stops
  - Diamond: centerX, centerY, gradient stops
- Реализация через Canvas API:
  - Angular: использует createConicGradient (современные браузеры) с fallback на сегментную отрисовку
  - Diamond: попиксельная отрисовка с manhattan distance для ромбовидной формы
- Градиенты применяются как fillPatternImage в Konva
- Поддержка gradient stops с интерполяцией цветов и прозрачности

### ✅ Zoom to Fit/Selection - ЗАВЕРШЕНА
- Ctrl/Cmd + 1: Zoom to Fit - автоматический масштаб для отображения всего контента
- Ctrl/Cmd + 2: Zoom to Selection - масштаб для отображения выбранных элементов
- Автоматическое вычисление bounds всех или выбранных элементов
- Центрирование контента в viewport
- Zoom с padding (10% для Fit, 20% для Selection)
- Поддержка ограничений zoom (0.1x - 10x)

### ✅ Rulers (Линейки) - ЗАВЕРШЕНА
- Ctrl/Cmd + R: Переключение отображения линеек
- Горизонтальная линейка (вверху) и вертикальная линейка (слева)
- Автоматическое масштабирование делений в зависимости от zoom
- Крупные деления каждые 100px (или 200px/500px при малом zoom)
- Мелкие деления каждые 10px для точной работы
- Отображение значений координат на крупных делениях
- Компонент Rulers.tsx с динамическими tick marks
- Состояние showRulers в CanvasState (по умолчанию включено)

### ✅ Frame Navigation - ЗАВЕРШЕНА
- Page Down: Переход к следующему фрейму
- Page Up: Переход к предыдущему фрейму
- Автоматический выбор фрейма и zoom к нему
- Циклическая навигация (после последнего фрейма → первый)
- Сортировка фреймов по порядку (order property)
- navigateToNextFrame и navigateToPreviousFrame в CanvasActions
- Работает только для frame элементов на верхнем уровне (root)

### ✅ Layer Ordering (управление порядком слоёв) - ЗАВЕРШЕНА
- Ctrl/Cmd + ]: Bring Forward - переместить слой на один уровень вверх
- Ctrl/Cmd + [: Send Backward - переместить слой на один уровень вниз
- Ctrl/Cmd + Shift + ]: Bring to Front - переместить на самый верх
- Ctrl/Cmd + Shift + [: Send to Back - переместить в самый низ
- Методы bringForward, sendBackward, bringToFront, sendToBack в ElementsActions
- Работает с siblings (элементами с одним parentId)
- Swap order для Forward/Backward, изменение на min/max order для Front/Back
- Поддержка undo/redo для всех операций

### ✅ Search в Layers Panel - ЗАВЕРШЕНА
- Поле поиска с иконкой лупы в Layers Panel
- Фильтрация элементов по имени в реальном времени
- Рекурсивный поиск включая дочерние элементы
- Кнопка очистки поиска (X) при непустом query
- Case-insensitive поиск
- Сообщение "Ничего не найдено" при отсутствии результатов
- useMemo для оптимизации фильтрации

### ✅ Lock/Unlock и Show/Hide Shortcuts - ЗАВЕРШЕНА
- Ctrl/Cmd + Shift + L: Toggle Lock (блокировка/разблокировка выбранных элементов)
- Ctrl/Cmd + Shift + H: Toggle Visibility (показать/скрыть выбранные элементы)
- Работает для всех выбранных элементов одновременно
- Быстрый доступ к часто используемым командам
- Улучшение workflow при работе со сложными макетами

### ✅ Select Parent (Enter) - ЗАВЕРШЕНА
- Enter: Выбрать родительский элемент для текущего выделенного
- Работает только если выбран один элемент с parentId
- Не конфликтует с Finish Path для Pen Tool
- Быстрая навигация вверх по иерархии элементов
- Полезно для работы с вложенными группами и фреймами

### ✅ Tab Navigation (Tab/Shift+Tab) - ЗАВЕРШЕНА
- Tab: Выбрать следующий элемент-sibling (на том же уровне)
- Shift+Tab: Выбрать предыдущий элемент-sibling
- Циклическая навигация (после последнего → первый)
- Работает только для одного выбранного элемента
- Сортировка siblings по order property
- Быстрая навигация между элементами одного родителя

### ✅ Grid Snapping (Привязка к сетке) - ЗАВЕРШЕНА
- Ctrl/Cmd + Shift + ': Toggle Snap to Grid (включить/выключить привязку)
- Кнопка с иконкой магнита в BottomToolbar
- Автоматическая привязка позиции элементов к сетке при перемещении:
  - Arrow Keys (←↑→↓) - позиция выравнивается по сетке
  - Drag & Drop - элементы "прилипают" к сетке при отпускании
- Применяется к gridSize (по умолчанию 10px)
- Визуальная индикация активного состояния (синяя кнопка)
- Работает совместно с показом/скрытием сетки (Ctrl+')
- Утилита snapToGrid в lib/utils.ts для точного округления координат

### ✅ Context Menu (Контекстное меню) - ЗАВЕРШЕНА
- Правый клик на элементе открывает контекстное меню
- Основные команды с keyboard shortcuts:
  - Копировать (Ctrl+C)
  - Вставить (Ctrl+V) - показывается если clipboard не пуст
  - Дублировать (Ctrl+D)
  - Заблокировать/Разблокировать (Ctrl+Shift+L)
  - Показать/Скрыть (Ctrl+Shift+H)
  - На передний план (Ctrl+Shift+])
  - Вперёд (Ctrl+])
  - Назад (Ctrl+[)
  - На задний план (Ctrl+Shift+[)
  - Удалить (Del)
- Автоматический выбор элемента при правом клике (если не выбран)
- Закрытие меню по клику вне меню или Escape
- Визуальное разделение групп команд (dividers)
- Красная подсветка для опасных операций (Delete)
- Компонент ContextMenu.tsx с MenuItem подкомпонентом

### ✅ Element Opacity Shortcuts (0-9) - ЗАВЕРШЕНА
- Клавиши 0-9 для быстрой установки opacity выбранных элементов:
  - 0 = 0% (полностью прозрачный)
  - 1 = 10%
  - 2 = 20%
  - 3 = 30%
  - 4 = 40%
  - 5 = 50%
  - 6 = 60%
  - 7 = 70%
  - 8 = 80%
  - 9 = 90%
- Работает только в select mode с выбранными элементами
- Применяется ко всем выбранным элементам одновременно
- Не конфликтует с другими shortcuts (tool shortcuts и zoom)

### ✅ Keyboard Shortcuts Help (Справка по горячим клавишам) - ЗАВЕРШЕНА
- Ctrl/Cmd + /: Открыть/закрыть справку по горячим клавишам
- Кнопка с иконкой вопроса в BottomToolbar
- Модальное окно с полным списком shortcuts
- Организация по категориям (10 категорий):
  - Инструменты (Tools)
  - Редактирование (Edit)
  - Группы и Компоненты
  - Порядок слоёв
  - Навигация и Выделение
  - Перемещение
  - Zoom и Вид
  - Настройки вида
  - Свойства элементов
  - Прототипирование
- Всего 60+ shortcuts с описаниями
- Закрытие по Escape или клику вне окна
- Адаптивный grid layout (1-2 колонки)
- Визуальное оформление kbd тегов для shortcuts
- Компонент KeyboardShortcutsHelp.tsx

### ✅ Guides (Направляющие линии) - ЗАВЕРШЕНА
- Клик по линейке для создания направляющей:
  - Горизонтальная линейка → горизонтальная направляющая
  - Вертикальная линейка → вертикальная направляющая
- Перетаскивание направляющих для изменения позиции:
  - Курсор ns-resize для горизонтальных guides
  - Курсор ew-resize для вертикальных guides
- Удаление направляющей: перетащить обратно к линейке
- Визуальное отображение:
  - Синий пунктирный цвет (#00A3FF)
  - Автоматическое масштабирование с zoom
  - Увеличенная hit area для легкого захвата
- Компонент Guides.tsx для рендеринга на canvas
- Хранение guides в CanvasState (id, type, position)
- Методы addGuide, removeGuide, updateGuide, clearGuides
- Интеграция с Rulers.tsx для создания guides кликом
