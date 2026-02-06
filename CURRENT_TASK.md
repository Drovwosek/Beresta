# Текущая задача: Auto-measurements

**Начато:** 2026-02-06
**Статус:** ✅ ЗАВЕРШЕНО (100%)
**Приоритет:** HIGH
**Время оценка:** 4-5 часов

## Описание
Реализация автоматических измерений расстояний между элементами при hover с зажатым Alt (как Dev Mode в Figma).
Показывает расстояния до ближайших элементов и размеры самого элемента.

## Checklist

### Phase 1: Core detection ✅ DONE
- [x] Detect hover над элементом (hoveredElementId в state)
- [x] Detect Alt key pressed (altPressed в state, global listener)
- [x] Найти ближайшие элементы (findNearestElements в measurements.ts)
- [x] Вычислить расстояния до них

### Phase 2: Measurements component ✅ DONE
- [x] Создать компонент Measurements.tsx
- [x] Рендерить measurement lines (красные линии)
- [x] Показывать размеры расстояний (monospace font)
- [x] Показывать размеры самого элемента (width x height)

### Phase 3: Zoom support ✅ DONE
- [x] Правильное масштабирование линий при zoom (strokeWidth={1 / zoom})
- [x] Правильное масштабирование текста при zoom (fontSize={11 / zoom})
- [x] Поддержка pan offset (Layer x={panX} y={panY})

### Phase 4: Polish ✅ DONE
- [x] Цвет линий: #FF0000 (красный)
- [x] Толщина линий: 1px
- [x] Шрифт: monospace, 11px
- [x] Background для текста: white с padding 2px
- [x] Только для ближайших элементов (не всех)

## Прогресс

**Завершено:** 16/16 задач (100%)
**Текущий шаг:** ✅ Все задачи выполнены!

## Что реализовано

### Files created:
1. ✅ `src/lib/measurements.ts` - утилита findNearestElements
2. ✅ `src/components/canvas/Measurements.tsx` - компонент визуализации

### Files modified:
1. ✅ `src/stores/slices/types.ts` - добавлены hoveredElementId, altPressed
2. ✅ `src/stores/slices/canvas.ts` - методы setHoveredElement, setAltPressed
3. ✅ `src/lib/useKeyboardShortcuts.ts` - global Alt key listener
4. ✅ `src/components/editor/Canvas.tsx` - интеграция Measurements компонента
5. ✅ `src/features/elements/renderers/ElementRenderer.tsx` - hover handlers

## Как работает

### Trigger
- Alt + Hover над элементом → показать measurements

### Алгоритм
1. При hover элемента → setHoveredElement(elementId)
2. При нажатии Alt → setAltPressed(true)
3. Если оба условия true → Measurements компонент активен
4. findNearestElements находит ближайшие в 4 направлениях
5. Рендерятся красные линии с текстом расстояний
6. Показываются размеры hoveredного элемента (width × height)

### Визуализация
- Красные линии (#FF0000) между элементами
- Толщина: 1px (масштабируется с zoom)
- Текст: monospace font, 11px (масштабируется с zoom)
- Background: white с padding 2px
- Поддержка zoom и pan

## Следующий коммит
"Auto-measurements - ЗАВЕРШЕНО ✅ (100%)"

Все фазы реализованы:
✅ Phase 1: Core detection
✅ Phase 2: Measurements component
✅ Phase 3: Zoom support
✅ Phase 4: Polish
