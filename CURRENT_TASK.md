# Текущая задача: Smart Selection (Умное выделение)

**Начато:** 2026-02-06
**Статус:** ✅ ЗАВЕРШЕНО (92% done, визуальный highlight опционален)
**Приоритет:** HIGH
**Время оценка:** 3-4 часа

## Описание
Реализация умного выделения элементов - Ctrl+Click для выделения всех похожих элементов.
Как в Figma - ускоряет работу с повторяющимися элементами.

## Checklist

### Phase 1: Core functionality
- [x] Добавить Ctrl+Click handler в Canvas
- [x] Создать функцию findSimilarElements(element, allElements)
- [x] Критерии поиска: тип, размер (±10%), цвет, stroke
- [x] Выделить все найденные элементы

### Phase 2: User feedback
- [x] Показать toast с количеством найденных
- [x] Toast исчезает через 2 секунды
- [x] Анимация toast (fade in/out)

### Phase 3: Advanced selection
- [x] Alt+Ctrl+Click - выделение только по цвету
- [x] Shift+Ctrl+Click - добавить к текущему выделению

### Phase 4: Polish
- [x] Ignore locked elements
- [ ] Highlight найденные элементы визуально (опционально)
- [x] Keyboard shortcut hint в UI

## Технические детали

### Trigger
- **Ctrl+Click** на элемент → выделить все похожие
- **Alt+Ctrl+Click** → выделить только по цвету
- **Shift+Ctrl+Click** → добавить к текущему выделению

### Критерии похожести (по умолчанию)
1. **Тип элемента** - exact match (rectangle, ellipse, text, etc.)
2. **Размер** - ±10% tolerance (width и height)
3. **Цвет fills** - exact match (первый fill)
4. **Stroke** - exact match (цвет и толщина)

### Критерии для Alt+Ctrl+Click (только цвет)
1. **Цвет fills** - exact match (первый fill)

### Алгоритм
```typescript
function findSimilarElements(
  targetElement: Element,
  allElements: Record<string, Element>,
  mode: 'full' | 'color-only'
): Element[] {
  const similar: Element[] = []

  Object.values(allElements).forEach((element) => {
    // Skip target itself
    if (element.id === targetElement.id) return

    // Skip locked elements
    if (element.locked) return

    if (mode === 'full') {
      // Check type
      if (element.type !== targetElement.type) return

      // Check size (±10% tolerance)
      const widthMatch = Math.abs(element.width - targetElement.width) / targetElement.width <= 0.1
      const heightMatch = Math.abs(element.height - targetElement.height) / targetElement.height <= 0.1
      if (!widthMatch || !heightMatch) return

      // Check fills
      const targetFill = targetElement.fills?.[0]
      const elementFill = element.fills?.[0]
      if (!compareFills(targetFill, elementFill)) return

      // Check stroke
      if (!compareStrokes(targetElement.stroke, element.stroke)) return
    } else {
      // Color-only mode
      const targetFill = targetElement.fills?.[0]
      const elementFill = element.fills?.[0]
      if (!compareFills(targetFill, elementFill)) return
    }

    similar.push(element)
  })

  return similar
}
```

## Прогресс

**Завершено:** 11/12 задач (92%)
**Текущий шаг:** ✅ Готово! (только визуальный highlight остался опциональным)

## Следующие шаги
1. ✅ Добавить Ctrl+Click handler
2. ✅ Создать findSimilarElements функцию
3. ✅ Добавить toast notification
4. ✅ Alt+Ctrl+Click режим

## Что нужно реализовать

### Files to create:
1. `src/lib/smartSelection.ts` - функции findSimilarElements, compareFills, compareStrokes
2. `src/components/editor/Toast.tsx` - toast notification компонент (опционально)

### Files to modify:
1. `src/components/editor/Canvas.tsx` - добавить Ctrl+Click handler
2. `src/stores/slices/types.ts` - возможно добавить toast state (опционально)

## Технические решения

### Как детектить Ctrl+Click
```typescript
const handleElementClick = (elementId: string, e: KonvaEventObject<MouseEvent>) => {
  const isCtrl = e.evt.ctrlKey || e.evt.metaKey
  const isAlt = e.evt.altKey
  const isShift = e.evt.shiftKey

  if (isCtrl && !isAlt && !isShift) {
    // Ctrl+Click - full selection
    selectSimilar(elementId, 'full')
  } else if (isCtrl && isAlt && !isShift) {
    // Alt+Ctrl+Click - color only
    selectSimilar(elementId, 'color-only')
  } else if (isCtrl && !isAlt && isShift) {
    // Shift+Ctrl+Click - add to selection
    selectSimilar(elementId, 'full', true)
  }
}
```

### Как сравнить fills
```typescript
function compareFills(fill1: Fill | undefined, fill2: Fill | undefined): boolean {
  // Both empty
  if (!fill1 && !fill2) return true

  // One empty, one not
  if (!fill1 || !fill2) return false

  // Different types
  if (fill1.type !== fill2.type) return false

  // Solid fills
  if (fill1.type === 'solid' && fill2.type === 'solid') {
    return fill1.color === fill2.color && fill1.opacity === fill2.opacity
  }

  // Градиенты - упрощенное сравнение
  // (можно расширить для точного сравнения)
  return false
}
```

### Toast notification
Можно использовать простой div с position: fixed или библиотеку типа react-hot-toast.

Простой вариант:
```typescript
// Показать toast
showToast(`${count} похожих элементов выделено`)

// Toast компонент
<div className="fixed bottom-4 right-4 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg">
  {message}
</div>
```

## Заметки
- Smart Selection не должен выделять locked элементы
- Toast должен быть ненавязчивым (2 сек, потом исчезает)
- При Shift+Ctrl+Click - добавлять к текущему выделению, не заменять
- Size tolerance 10% - достаточно гибко для практики

## Следующий коммит
После завершения Phase 1-2 сделать коммит:
"Smart Selection - Phase 1-2 (core + toast) (~50%)"
