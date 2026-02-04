# Лучшие практики кода

## Именование файлов

- **Не дублировать контекст папки в названии файла**
  - ❌ `slices/coreSlice.ts`
  - ✅ `slices/core.ts`
  - ❌ `hooks/useElementDragHook.ts`
  - ✅ `hooks/useElementDrag.ts`

## Структура кода

### Store (Zustand)

- **Slice pattern** - разбивать большие store на слайсы по доменам
- Каждый слайс содержит: state + actions для одного домена
- Главный `index.ts` комбинирует слайсы
- Типы выносить в отдельный `types.ts`

### Компоненты

- **Максимум 200 строк** на файл
- Выносить переиспользуемые части в подкомпоненты
- Создавать папку с компонентами если их больше 2-3

### Утилиты

- **Выносить дублирующийся код** в `lib/`
- Константы и маппинги - в отдельные файлы
- Хелпер-функции вместо inline логики

## Оптимизация

### Мемоизация

- `useMemo` для вычисляемых значений
- `useCallback` для функций-обработчиков
- `React.memo` для компонентов с частым ре-рендером

**Паттерн для рендереров:**

```tsx
// Мемоизация вычислений
const fillProps = useMemo(() => applyFillToKonva(element), [element])
const effectsProps = useMemo(() => applyEffectsToKonva(element.effects || []), [element.effects])
const globalCompositeOperation = useMemo(
  () => getGlobalCompositeOperation(element.blendMode),
  [element.blendMode]
)

// Мемоизация обработчиков
const handleClick = useCallback(
  (e: any) => {
    if (element.locked) return
    e.cancelBubble = true
    select(element.id)
  },
  [element.locked, element.id, select]
)

const handleMouseEnter = useCallback(() => setHovered(element.id), [element.id, setHovered])
const handleMouseLeave = useCallback(() => setHovered(null), [setHovered])
```

### Избегать дублирования

- Общие константы (blendModeMap, defaults) - в утилиты
- Общая логика - в хуки или хелперы
