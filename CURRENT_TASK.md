# Текущая задача: Snap to Guides

**Начато:** 2026-02-06
**Статус:** В процессе (58% done)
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

### Phase 3: Visual feedback
- [ ] Создать компонент SnapIndicator.tsx
- [ ] Показать красную линию при snap (100ms)
- [ ] Рендерить indicator в Canvas

### Phase 4: UI Controls
- [ ] Добавить toggle кнопку в BottomToolbar
- [ ] Добавить keyboard shortcut (Ctrl+Shift+;)
- [ ] Иконка для кнопки (использовать Magnet из lucide-react)
- [ ] Active state visualization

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

**Завершено:** 7/12 задач (58%)
**Текущий шаг:** Визуальная индикация snap (Phase 3)

## Следующие шаги
1. ✅ ~~Завершить утилиты snapping~~
2. ✅ ~~Интегрировать в drag & drop~~
3. ✅ ~~Интегрировать в keyboard movement~~
4. 🔄 Добавить визуальную индикацию (NEXT)
5. ⏳ Добавить UI controls

## Что реализовано

### Files changed:
1. `src/stores/slices/types.ts` - добавлен snapToGuides в CanvasState, toggleSnapToGuides в CanvasActions
2. `src/stores/slices/canvas.ts` - initial state и метод toggleSnapToGuides
3. `src/lib/utils.ts` - функции findNearestGuide и snapToGuides
4. `src/features/elements/hooks/useElementDrag.ts` - интеграция snap в drag & drop
5. `src/lib/useKeyboardShortcuts.ts` - интеграция snap в arrow keys movement

### Как работает сейчас:
- При drag элемента проверяются все edges (left, right, top, bottom, center)
- При перемещении Arrow Keys проверяются все edges аналогично drag
- Если edge находится в пределах 5px от guide, элемент прилипает к guide
- Priority: left > center > right для X, top > center > bottom для Y
- Guides имеют приоритет над grid snapping

## Заметки
- Snap работает только если snapToGuides: true
- Snap имеет приоритет над grid snapping
- При snap к guide, grid snapping игнорируется
- Threshold 5px работает в canvas coordinates (не зависит от zoom)

## Следующий коммит
После завершения Phase 2 сделать коммит:
"Snap to Guides - Phase 1-2 (core + integration) (58%)"
