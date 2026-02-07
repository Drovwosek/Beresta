# Текущая задача: Context Menu (Контекстное меню)

**Начато:** 2026-02-06
**Статус:** Начинаем (0% done)
**Приоритет:** HIGH
**Время оценка:** 2-3 часа

## Описание
Контекстное меню (правый клик) для быстрого доступа к часто используемым операциям.

## Checklist

### Phase 1: Базовое контекстное меню
- [ ] Создать ContextMenu компонент
- [ ] Обработка right-click на элементах
- [ ] Позиционирование меню у курсора
- [ ] Закрытие при клике вне меню

### Phase 2: Основные команды
- [ ] Copy (Ctrl+C)
- [ ] Paste (Ctrl+V)
- [ ] Duplicate (Ctrl+D)
- [ ] Delete (Del)
- [ ] Lock/Unlock (Ctrl+Shift+L)
- [ ] Show/Hide (Ctrl+Shift+H)

### Phase 3: Порядок слоёв
- [ ] Bring Forward (Ctrl+])
- [ ] Send Backward (Ctrl+[)
- [ ] Bring to Front (Ctrl+Shift+])
- [ ] Send to Back (Ctrl+Shift+[)

### Phase 4: Группы и стили
- [ ] Group (Ctrl+G)
- [ ] Ungroup (Ctrl+Shift+G)
- [ ] Copy Styles (Ctrl+Alt+C)
- [ ] Paste Styles (Ctrl+Alt+V)

## Технические детали

### Структура компонента
```typescript
interface ContextMenuItem {
  label: string
  shortcut?: string
  action: () => void
  separator?: boolean
  disabled?: boolean
}

<ContextMenu
  x={mouseX}
  y={mouseY}
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  items={menuItems}
/>
```

### Позиционирование
- Показывать у курсора
- Не выходить за границы viewport
- Закрывать при Escape или клике вне меню

## Прогресс
**Завершено:** 0/16 задач (0%)
**Текущий шаг:** Phase 1 (NEXT)

## Файлы
1. `src/components/ui/ContextMenu.tsx` (НОВЫЙ)
2. `src/features/elements/renderers/ElementRenderer.tsx`
3. `src/components/editor/Canvas.tsx`
