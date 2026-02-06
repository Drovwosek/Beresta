# Текущая задача: Snap to Guides

**Начато:** 2026-02-06
**Статус:** ✅ ЗАВЕРШЕНО (100%)
**Приоритет:** HIGH
**Время оценка:** 2-3 часа

## Описание
Реализация привязки элементов к направляющим линиям при перемещении (как в Figma).
Элементы автоматически "прилипают" к guides при приближении на 5px.

## Checklist

### Phase 1: Core functionality ✅ DONE
- [x] Добавить `snapToGuides: boolean` в CanvasState
- [x] Добавить `toggleSnapToGuides` в CanvasActions
- [x] Инициализировать snapToGuides: false в initialCanvasState
- [x] Создать функцию `findNearestGuide` в lib/utils.ts
- [x] Создать функцию `snapToGuides` в lib/utils.ts

### Phase 2: Integration ✅ DONE
- [x] Интегрировать snap в useElementDrag hook
- [x] Интегрировать snap в Arrow Keys (useKeyboardShortcuts)
- [x] Snap для всех краёв элемента: left, right, top, bottom, center

### Phase 3: Visual feedback ✅ DONE
- [x] Создать компонент SnapIndicator.tsx
- [x] Показать красную линию при snap (100ms)
- [x] Рендерить indicator в Canvas

### Phase 4: UI Controls ✅ DONE
- [x] Добавить toggle кнопку в BottomToolbar
- [x] Добавить keyboard shortcut (Ctrl+Shift+;)
- [x] Иконка для кнопки (Crosshair из lucide-react)
- [x] Active state visualization

## Технические детали

### Threshold
- 5px в canvas coordinates (не screen pixels!)
- Независимо от zoom level

### Snap priority
1. Guides (highest)
2. Grid (if both enabled, guides win)
3. Nothing

### Snap edges
Проверять 5 точек элемента:
- Left edge (element.x) ✅
- Right edge (element.x + element.width) ✅
- Top edge (element.y) ✅
- Bottom edge (element.y + element.height) ✅
- Center (element.x + element.width/2, element.y + element.height/2) ✅

### Visual feedback
- Color: #FF0000 (red)
- Width: 1px
- Duration: 100ms
- Full canvas height/width

## Прогресс

**Завершено:** 12/12 задач (100%)
**Текущий шаг:** ✅ Все задачи выполнены!

## Следующие шаги
1. ✅ ~~Завершить утилиты snapping~~
2. ✅ ~~Интегрировать в drag & drop~~
3. ✅ ~~Интегрировать в keyboard movement~~
4. ✅ ~~Добавить визуальную индикацию~~
5. ✅ ~~Добавить UI controls~~

🎉 **Snap to Guides полностью реализован!**

## Что реализовано

### Files changed:
1. `src/stores/slices/types.ts` - добавлен snapToGuides, snapLine в CanvasState; toggleSnapToGuides, setSnapLine, clearSnapLine в CanvasActions
2. `src/stores/slices/canvas.ts` - initial state и методы toggleSnapToGuides, setSnapLine, clearSnapLine
3. `src/lib/utils.ts` - функции findNearestGuide и snapToGuides (с snappedGuide return)
4. `src/features/elements/hooks/useElementDrag.ts` - интеграция snap в drag & drop с visual indicator
5. `src/lib/useKeyboardShortcuts.ts` - интеграция snap в arrow keys + keyboard shortcut Ctrl+Shift+;
6. `src/components/canvas/SnapIndicator.tsx` - компонент красной линии (100ms)
7. `src/components/editor/Canvas.tsx` - рендеринг SnapIndicator
8. `src/app/layout/BottomToolbar.tsx` - toggle кнопка с иконкой Crosshair
9. `src/components/editor/KeyboardShortcutsHelp.tsx` - добавлен shortcut в справку

### Как работает сейчас:
- При drag элемента проверяются все edges (left, right, top, bottom, center)
- При перемещении Arrow Keys проверяются все edges аналогично drag
- Если edge находится в пределах 5px от guide, элемент прилипает к guide
- Priority: left > center > right для X, top > center > bottom для Y
- Guides имеют приоритет над grid snapping
- При snap показывается красная линия (1px) на 100ms в позиции guide
- Snap indicator автоматически исчезает через 100ms
- Toggle кнопка в BottomToolbar с иконкой Crosshair
- Keyboard shortcut: Ctrl+Shift+; для переключения
- Active state visualization (кнопка подсвечивается когда snap включен)

## Заметки
- Snap работает только если snapToGuides: true
- Snap имеет приоритет над grid snapping
- При snap к guide, grid snapping игнорируется
- Threshold 5px работает в canvas coordinates (не зависит от zoom)

## Финальный коммит
"Snap to Guides - ЗАВЕРШЕНО (Phase 4 - UI Controls) (100%)"

Все 4 фазы реализованы:
✅ Phase 1: Core functionality
✅ Phase 2: Integration (drag & arrow keys)
✅ Phase 3: Visual feedback (red line indicator)
✅ Phase 4: UI Controls (button + shortcut)
