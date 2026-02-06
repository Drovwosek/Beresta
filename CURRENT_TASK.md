# Текущая задача: Multiple Drop Shadows (Множественные тени)

**Начато:** 2026-02-06
**Статус:** Начинаем (0% done)
**Приоритет:** HIGH
**Время оценка:** 2-3 часа

## Описание
Поддержка до 8 внешних теней на один элемент (как в Figma).
Сейчас поддерживается только 1 тень, нужно расширить.

## Checklist

### Phase 1: Расширить UI
- [ ] EffectsEditor: поддержка multiple shadows
- [ ] Кнопка "+ Add Shadow" (до 8 теней)
- [ ] Удаление тени
- [ ] Reorder shadows (порядок важен)

### Phase 2: Рендеринг
- [ ] Multiple shadows в рендерерах
- [ ] Stacking order (первая = нижний слой)

## Технические детали

### Konva Workaround
Konva поддерживает только 1 shadow. Решение - render multiple Groups:

```typescript
<Group>
  {dropShadows.map((shadow, i) => (
    <Rect
      key={i}
      shadowEnabled={true}
      shadowColor={shadow.color}
      shadowOffsetX={shadow.offsetX}
      shadowOffsetY={shadow.offsetY}
      shadowBlur={shadow.blur}
      shadowOpacity={shadow.opacity}
      fill={i === last ? fill : 'transparent'}
    />
  ))}
</Group>
```

## Прогресс
**Завершено:** 0/6 задач (0%)
**Текущий шаг:** Phase 1 (NEXT)

## Файлы
1. `src/components/editor/EffectsEditor.tsx`
2. `src/features/elements/renderers/*.tsx`
