# Текущая задача: Auto-measurements

**Начато:** 2026-02-06
**Статус:** Начинаем (0% done)
**Приоритет:** HIGH
**Время оценка:** 4-5 часов

## Описание
Реализация автоматических измерений расстояний между элементами при hover с зажатым Alt (как Dev Mode в Figma).
Показывает расстояния до ближайших элементов и размеры самого элемента.

## Checklist

### Phase 1: Core detection
- [ ] Detect hover над элементом
- [ ] Detect Alt key pressed
- [ ] Найти ближайшие элементы (4 направления: top, right, bottom, left)
- [ ] Вычислить расстояния до них

### Phase 2: Measurements component
- [ ] Создать компонент Measurements.tsx
- [ ] Рендерить measurement lines (красные линии)
- [ ] Показывать размеры расстояний (monospace font)
- [ ] Показывать размеры самого элемента (width x height)

### Phase 3: Zoom support
- [ ] Правильное масштабирование линий при zoom
- [ ] Правильное масштабирование текста при zoom
- [ ] Поддержка pan offset

### Phase 4: Polish
- [ ] Цвет линий: #FF0000 (красный)
- [ ] Толщина линий: 1px
- [ ] Шрифт: monospace, 11px
- [ ] Background для текста: white с padding 2px
- [ ] Только для ближайших элементов (не всех)

## Технические детали

### Trigger
- Alt + Hover над элементом → показать measurements

### Measurements
- Расстояния до 4 ближайших элементов (top, right, bottom, left)
- Размеры hoveredного элемента (width x height)
- Красные линии (#FF0000) толщиной 1px
- Текст: monospace, 11px

### Поиск ближайших элементов
Для каждого направления (top, right, bottom, left):
1. Найти все элементы в этом направлении
2. Выбрать ближайший (по расстоянию до края)
3. Вычислить расстояние между краями

### Visual structure
```
     ┌─────────────┐
     │   Element   │
  42px    (200x100)
     └─────────────┘
           ↓ 50px
     ┌─────────────┐
     │   Nearest   │
```

## Прогресс

**Завершено:** 0/16 задач (0%)
**Текущий шаг:** Начало Phase 1 (detection)

## Следующие шаги
1. 🔄 Реализовать Alt + Hover detection (NEXT)
2. ⏳ Найти ближайшие элементы
3. ⏳ Создать компонент Measurements
4. ⏳ Добавить zoom support

## Что нужно реализовать

### Files to create:
1. `src/components/canvas/Measurements.tsx` - компонент измерений
2. `src/lib/measurements.ts` - утилиты для поиска ближайших элементов и вычисления расстояний

### Files to modify:
1. `src/stores/slices/types.ts` - добавить measurementsVisible, hoveredElementId в CanvasState
2. `src/stores/slices/canvas.ts` - методы setMeasurementsVisible, setHoveredElementId
3. `src/components/editor/Canvas.tsx` - интеграция Measurements компонента
4. Все ElementRenderer компоненты - добавить onMouseEnter/onMouseLeave handlers

## Технические решения

### Как хранить состояние
```typescript
interface CanvasState {
  // ...
  hoveredElementId: string | null  // ID hoveredного элемента
  altPressed: boolean  // Alt key pressed
}
```

### Как найти ближайшие элементы
```typescript
function findNearestElements(
  targetElement: Element,
  allElements: Element[]
): {
  top: { element: Element; distance: number } | null
  right: { element: Element; distance: number } | null
  bottom: { element: Element; distance: number } | null
  left: { element: Element; distance: number } | null
} {
  // Для каждого направления:
  // 1. Отфильтровать элементы в этом направлении
  // 2. Выбрать ближайший (min distance)
  // 3. Вычислить расстояние между краями
}
```

### Как рендерить measurements
```typescript
<Layer>
  {/* Vertical line to top element */}
  <Line points={[x, y1, x, y2]} stroke="#FF0000" strokeWidth={1} />
  {/* Distance text */}
  <Text
    text="42px"
    x={x}
    y={(y1 + y2) / 2}
    fontSize={11}
    fontFamily="monospace"
    fill="#000000"
  />
  {/* Background for text */}
  <Rect ... fill="#FFFFFF" />
</Layer>
```

## Заметки
- Measurements показываются только если Alt зажат И курсор на элементе
- Показываются только ближайшие элементы (не все)
- Расстояния вычисляются в canvas coordinates (не screen pixels)
- Нужно учитывать zoom и pan при рендеринге

## Следующий коммит
После завершения Phase 1-2 сделать коммит:
"Auto-measurements - Phase 1-2 (detection + component) (~50%)"
