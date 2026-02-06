# Figma: Полный дизайн-документ функционала

## PHASE 0-1: For Beginners & Hobbyists (6-8 месяцев)

### Месяцы 0-4: MVP - Базовый редактор

#### Инструменты рисования
- **Rectangle Tool** — создание прямоугольников с настраиваемым радиусом углов
- **Ellipse Tool** — создание кругов и эллипсов
- **Line Tool** — рисование прямых линий
- **Polygon Tool** — создание многоугольников с настраиваемым количеством сторон
- **Star Tool** — создание звёзд с настраиваемым количеством лучей

#### Работа с фреймами
- **Frame Tool** — создание контейнеров для организации дизайнов
- **Frame Presets** — предустановленные размеры (Desktop: 1440x900, Phone: 375x667, Tablet: 768x1024)
- **Nested Frames** — возможность помещать фреймы внутрь других фреймов
- **Group** — группировка нескольких слоёв в один контейнер
- **Clip Content** — обрезка содержимого по границам фрейма

#### Панель слоёв
- **Layers Panel** — иерархическое отображение всех слоёв
- **Layer Visibility** — показ/скрытие слоёв
- **Layer Lock** — блокировка слоёв от редактирования
- **Layer Rename** — переименование слоёв
- **Parent-Child Relationship** — отношения родитель-потомок между слоями

#### Текст
- **Text Tool** — создание текстовых слоёв
- **Font Family** — выбор семейства шрифта
- **Font Size** — размер шрифта (в пикселях)
- **Font Weight** — вес шрифта (Light, Regular, Bold, etc.)
- **Text Alignment** — выравнивание текста (left, center, right, justified)
- **Line Height** — межстрочный интервал
- **Letter Spacing** — межбуквенный интервал
- **Text Color** — цвет текста

#### Заливки
- **Solid Fill** — сплошная заливка одним цветом
- **Linear Gradient** — линейный градиент с двумя или более точками
- **Radial Gradient** — радиальный градиент от центра
- **Fill Opacity** — прозрачность заливки (0-100%)
- **Multiple Fills** — возможность применить несколько заливок к одному слою

#### Обводки
- **Solid Stroke** — сплошная обводка
- **Stroke Weight** — толщина обводки в пикселях
- **Stroke Alignment** — выравнивание обводки (center, inside, outside)
- **Stroke Color** — цвет обводки
- **Stroke Opacity** — прозрачность обводки

#### Трансформации
- **Move Tool** — перемещение объектов
- **Resize** — изменение размера объектов
- **Rotate** — поворот объектов на заданный угол
- **Corner Radius** — радиус скругления углов для прямоугольников
- **X, Y Position** — точные координаты объекта на канвасе
- **Width, Height** — точные размеры объекта

#### Выравнивание
- **Align Left** — выравнивание по левому краю
- **Align Horizontal Centers** — центрирование по горизонтали
- **Align Right** — выравнивание по правому краю
- **Align Top** — выравнивание по верхнему краю
- **Align Vertical Centers** — центрирование по вертикали
- **Align Bottom** — выравнивание по нижнему краю
- **Distribute Horizontal Spacing** — равномерное распределение по горизонтали
- **Distribute Vertical Spacing** — равномерное распределение по вертикали

#### Import/Export
- **Import PNG** — импорт PNG изображений
- **Import JPG** — импорт JPG изображений
- **Export to PNG** — экспорт выбранных объектов в PNG
- **Export to JPG** — экспорт выбранных объектов в JPG
- **Drag & Drop Images** — перетаскивание изображений на канвас

#### Collaboration
- **Real-time Collaboration** — одновременная работа нескольких пользователей
- **Multi-cursor** — отображение курсоров других пользователей
- **User Avatars** — аватары активных пользователей на канвасе
- **Comments** — добавление комментариев на канвасе
- **@Mentions** — упоминание конкретных пользователей в комментариях
- **Comment Threads** — цепочки комментариев с ответами
- **Resolve Comments** — закрытие решённых комментариев

#### Version History
- **Autosave** — автоматическое сохранение изменений
- **Version History** — просмотр истории изменений файла
- **Restore Previous Version** — восстановление предыдущей версии

---

### Месяцы 4-8: Векторная мощь

#### Pen Tool
- **Pen Tool** — создание произвольных векторных путей
- **Bezier Curves** — создание кривых с помощью ручек Безье
- **Add Anchor Points** — добавление опорных точек на пути
- **Delete Anchor Points** — удаление опорных точек
- **Convert Point** — преобразование точек между прямыми и кривыми

#### Vector Networks
- **Vector Networks** — уникальная система Figma для создания разветвляющихся векторных форм
- **Branching Paths** — пути, которые могут разветвляться в любом направлении
- **Multiple Endpoints** — несколько конечных точек в одной векторной сети

#### Vector Edit Mode
- **Enter Vector Edit Mode** — вход в режим редактирования векторов (Enter)
- **Move Tool** — перемещение опорных точек и ручек
- **Bend Tool** — добавление кривизны к прямым сегментам
- **Mirror Handles** — зеркалирование ручек Безье (угол и длина)

#### Boolean Operations
- **Union** — объединение нескольких форм в одну
- **Subtract** — вычитание верхней формы из нижней
- **Intersect** — создание формы из пересечения
- **Exclude** — удаление области пересечения, сохранение остального
- **Boolean Groups** — неразрушающие булевы группы (можно редактировать отдельные формы)
- **Flatten Selection** — слияние булевой группы в единый векторный объект

#### Masks
- **Use as Mask** — использование верхнего слоя как маски
- **Show/Hide Mask** — показ/скрытие маски
- **Edit Mask** — редактирование формы маски
- **Edit Masked Content** — редактирование содержимого под маской

#### Дополнительные инструменты
- **Arc Tool** — создание дуг и сегментов окружности

#### Расширенные заливки
- **Image Fill** — заливка изображением
- **Image Crop** — кадрирование изображения в заливке
- **Image Fit Settings** — настройки вписывания изображения (Fill, Fit, Crop, Tile)
- **Pattern Fill** — базовые паттерн-заливки

#### Расширенные обводки
- **Dashed Stroke** — пунктирная обводка
- **Dash Length** — длина штриха в пунктире
- **Gap Length** — длина промежутка в пунктире
- **Stroke Cap** — окончание линии (None, Round, Square)
- **Stroke Join** — соединение углов (Miter, Round, Bevel)

#### Эффекты
- **Drop Shadow** — внешняя тень
  - X Offset — смещение по горизонтали
  - Y Offset — смещение по вертикали
  - Blur — размытие тени
  - Color — цвет тени
  - Opacity — прозрачность тени
- **Inner Shadow** — внутренняя тень с теми же параметрами
- **Layer Blur** — размытие всего слоя
  - Blur Amount — степень размытия

#### Blend Modes
- **Normal** — обычный режим наложения
- **Multiply** — умножение (затемнение)
- **Screen** — осветление
- **Overlay** — перекрытие (сочетание Multiply и Screen)

#### Export
- **SVG Export** — экспорт в SVG формат
- **SVG Import** — импорт SVG файлов

---

## PHASE 2-3: For UI/UX Designers (8 месяцев)

### Месяцы 8-12: Компоненты и переиспользование

#### Components
- **Create Component** — создание главного компонента из выделения
- **Main Component** — основной компонент, который содержит дефолтные значения
- **Instance** — экземпляр компонента, связанный с главным
- **Detach Instance** — отсоединение экземпляра от главного компонента
- **Reset Instance** — сброс изменений экземпляра к дефолтным значениям главного компонента
- **Push Changes** — применение изменений главного компонента ко всем экземплярам
- **Instance Swapping** — замена одного экземпляра другим компонентом
- **Component Descriptions** — текстовые описания компонентов

#### Text Styles
- **Create Text Style** — создание переиспользуемого текстового стиля
- **Apply Text Style** — применение сохранённого стиля к тексту
- **Edit Text Style** — редактирование стиля (обновляет все использования)
- **Text Style Properties** — все свойства шрифта сохраняются в стиле
  - Font family, size, weight
  - Line height, letter spacing
  - Paragraph spacing
  - Text alignment, decoration, case

#### Color Styles
- **Create Color Style** — создание переиспользуемого цветового стиля
- **Apply Color Style** — применение к заливкам и обводкам
- **Edit Color Style** — изменение цвета обновляет все использования
- **Gradient Color Styles** — сохранение градиентов как стилей
- **Multiple Fills in Style** — стили могут содержать несколько заливок

#### Effect Styles
- **Create Effect Style** — сохранение теней и размытия как стиля
- **Shadow Effect Styles** — стили с drop shadow и inner shadow
- **Blur Effect Styles** — стили с layer blur

#### Team Libraries
- **Publish Library** — публикация компонентов и стилей как библиотеки
- **Subscribe to Library** — подключение опубликованной библиотеки
- **Library Updates** — уведомления об обновлениях библиотек
- **Accept/Reject Updates** — выбор, какие обновления применить
- **Library Components in Assets Panel** — доступ к компонентам библиотеки через Assets
- **Library Styles** — использование стилей из библиотек

#### Assets Panel
- **Components Tab** — просмотр всех компонентов в файле и библиотеках
- **Styles Tab** — просмотр всех стилей (text, color, effect)
- **Search Assets** — поиск компонентов и стилей по названию
- **Assets Organization** — организация через naming с слешами (Button/Primary)

#### Utilities
- **Copy/Paste Styles** — копирование стилей между объектами
- **Copy/Paste Properties** — копирование конкретных свойств

---

### Месяцы 12-16: Адаптивность

#### Constraints
- **Horizontal Constraints**:
  - Left — привязка к левому краю родителя
  - Right — привязка к правому краю
  - Left & Right — растягивание между краями
  - Center — центрирование по горизонтали
  - Scale — масштабирование пропорционально
- **Vertical Constraints**:
  - Top — привязка к верхнему краю
  - Bottom — привязка к нижнему краю
  - Top & Bottom — растягивание между краями
  - Center — центрирование по вертикали
  - Scale — масштабирование пропорционально
- **Constraints Application** — применение ограничений к child объектам во фреймах
- **Constraints Visualization** — отображение пунктирными линиями

#### Auto Layout
- **Add Auto Layout** — применение auto layout к фрейму или выделению
- **Direction** — горизонтальное или вертикальное расположение
- **Padding** — внутренние отступы:
  - Top padding
  - Right padding
  - Bottom padding
  - Left padding
  - Uniform padding (все стороны одинаковые)
- **Gap Between Items** — расстояние между элементами
  - Horizontal gap
  - Vertical gap
- **Primary Axis Alignment** — выравнивание вдоль основной оси:
  - Packed (начало)
  - Space between (равномерно с краями)
  - Space around (равномерно с отступами)
- **Counter Axis Alignment** — выравнивание вдоль поперечной оси:
  - Start
  - Center
  - End

#### Resizing в Auto Layout
- **Hug Contents** — размер фрейма подстраивается под содержимое
- **Fill Container** — элемент заполняет доступное пространство родителя
- **Fixed Width** — фиксированная ширина
- **Fixed Height** — фиксированная высота
- **Min Width** — минимальная ширина
- **Max Width** — максимальная ширина
- **Min Height** — минимальная высота
- **Max Height** — максимальная высота

#### Layout Grids
- **Grid** — квадратная сетка
  - Grid size (размер ячейки)
  - Color и opacity
- **Columns** — система колонок
  - Count (количество)
  - Type (Stretch, Left, Right, Center)
  - Width (ширина колонки)
  - Gutter (расстояние между колонками)
  - Margin (внешние отступы)
  - Offset (смещение)
  - Color и opacity
- **Rows** — система строк (те же параметры что у Columns)
- **Multiple Grids** — несколько направляющих одновременно на фрейме

#### Frame Presets
- **Desktop Presets**:
  - Desktop (1440 × 1024)
  - Desktop HD (1920 × 1080)
  - MacBook Pro 14" (3024 × 1964)
  - iMac 24" (4480 × 2520)
- **Tablet Presets**:
  - iPad Pro 11" (2388 × 1668)
  - iPad Pro 12.9" (2732 × 2048)
  - iPad Mini (2266 × 1488)
  - Surface Pro 8 (2880 × 1920)
- **Phone Presets**:
  - iPhone 15 Pro (393 × 852)
  - iPhone 15 Pro Max (430 × 932)
  - iPhone SE (375 × 667)
  - Android Large (360 × 800)
  - Android Small (360 × 640)
- **Watch Presets**:
  - Apple Watch 45mm (396 × 484)
  - Apple Watch 41mm (368 × 448)
- **Social Media Presets**:
  - Instagram Post (1080 × 1080)
  - Instagram Story (1080 × 1920)
  - Facebook Post (1200 × 630)
  - Twitter Post (1200 × 675)

#### Additional Tools
- **Smart Selection** — умное выделение для быстрой настройки отступов
  - Показывает розовые линии между объектами
  - Позволяет изменять spacing перетаскиванием

---

## PHASE 4: For Product Designers & Teams (4 месяца)

### Месяцы 16-20: Прототипирование

#### Prototype Mode
- **Prototype Tab** — отдельная вкладка для настройки прототипа
- **Connection Wires** — визуальные связи между фреймами

#### Interactions (Триггеры)
- **On Click** — срабатывает при клике на элемент
- **On Hover** — срабатывает при наведении курсора
- **On Press** — срабатывает при нажатии
- **On Drag** — срабатывает при перетаскивании
- **Mouse Enter** — курсор входит в область элемента
- **Mouse Leave** — курсор покидает область элемента
- **Mouse Down** — нажатие кнопки мыши
- **Mouse Up** — отпускание кнопки мыши
- **After Delay** — срабатывание через заданное время (в миллисекундах)

#### Actions (Действия)
- **Navigate To** — переход к другому фрейму
- **Back** — возврат к предыдущему фрейму
- **Open Link** — открытие внешней URL
- **Scroll To** — прокрутка к определённому элементу
  - Scroll to target
  - Scroll position (Top, Center, Bottom)

#### Transitions (Переходы)
- **Instant** — мгновенный переход без анимации
- **Dissolve** — растворение (crossfade)
- **Smart Animate** — автоматическая анимация совпадающих слоёв
  - Анимирует position, size, rotation, opacity
  - Работает с одинаково названными слоями
- **Move In** — новый фрейм входит поверх текущего
  - Direction: Left, Right, Top, Bottom
- **Move Out** — текущий фрейм уходит, открывая новый
  - Direction: Left, Right, Top, Bottom
- **Push** — новый фрейм выталкивает текущий
  - Direction: Left, Right, Top, Bottom
- **Slide In** — новый фрейм скользит поверх
  - Direction: Left, Right, Top, Bottom
- **Slide Out** — текущий фрейм скользит, открывая новый
  - Direction: Left, Right, Top, Bottom

#### Animation Settings
- **Ease Type** — тип смягчения анимации:
  - Linear — линейная анимация
  - Ease In — ускорение к концу
  - Ease Out — замедление к концу
  - Ease In and Out — ускорение в начале и замедление в конце
  - Custom Bezier — пользовательская кривая Безье
  - Custom Spring — пружинная анимация с bounce
- **Duration** — длительность анимации в миллисекундах (1-10000ms)
- **Spring Settings** (для Custom Spring):
  - Stiffness — жёсткость пружины
  - Damping — затухание
  - Mass — масса объекта

#### Overlays
- **Open as Overlay** — открытие фрейма как оверлея поверх текущего
- **Overlay Position**:
  - Manual — ручное позиционирование
  - Top Left, Top Center, Top Right
  - Center, Center Left, Center Right
  - Bottom Left, Bottom Center, Bottom Right
- **Overlay Background**:
  - None — без фона
  - Solid Color — сплошной цвет с настраиваемой прозрачностью
- **Close when clicking outside** — закрытие оверлея при клике вне его области
- **Close Overlay** (action) — явное закрытие оверлея

#### Present Mode
- **Present** — запуск прототипа в полноэкранном режиме
- **Present from current frame** — начало презентации с выбранного фрейма
- **Present Settings**:
  - Starting frame
  - Device frame (показывать/скрывать рамку устройства)
  - Background color
  - Hotspot hints (подсказки кликабельных областей)

#### Sharing
- **Share Prototype Link** — создание публичной ссылки на прототип
- **Link Settings**:
  - Anyone with the link can view
  - Password protection
  - Allow comments

#### Device Preview
- **Figma Mirror** — просмотр прототипа на реальном устройстве (iOS/Android app)
- **Browser Preview** — предпросмотр в браузере

---

## PHASE 5: For Design Systems Teams (8 месяцев)

### Месяцы 20-24: Варианты и продвинутые компоненты

#### Variants
- **Combine as Variants** — объединение нескольких компонентов в Component Set
- **Component Set** — контейнер для вариантов одного компонента
- **Variant Properties** — пользовательские свойства (State, Size, Type, etc.)
- **Variant Values** — значения свойств (Default, Hover, Pressed / Small, Large)
- **Add Variant** — добавление нового варианта в набор
- **Remove Variant** — удаление варианта из набора
- **Organize Variants** — размещение вариантов в сетке, строках или колонках
- **Variant Naming** — автоматическое именование на основе свойств

#### Component Properties
- **Boolean Properties** — переключатели для показа/скрытия слоёв
  - Default value (on/off)
  - Layer visibility control
- **Text Properties** — редактируемые текстовые поля
  - Default text value
  - Character limit (optional)
- **Instance Swap Properties** — замена вложенных компонентов
  - Preferred values (список рекомендуемых компонентов)
  - Allowed component types
- **Variant Properties** — переключение между вариантами компонента

#### Interactive Components
- **Interactions Between Variants** — прототипирование между вариантами
  - Change to variant (действие)
  - State changes (hover → hover state)
- **Component Playground** — тестирование интеракций прямо в Assets Panel
- **Nested Interactive Components** — интерактивность работает на любом уровне вложенности

#### Advanced Auto Layout
- **Wrap** — автоматический перенос элементов на новую строку
- **Absolute Position** — элемент игнорирует auto layout (фиксированная позиция)
  - Positioned manually
  - Doesn't affect layout of siblings
- **Canvas Stacking** — порядок отрисовки элементов:
  - First on Top
  - Last on Top
- **Multi-dimensional Flows** — комбинирование horizontal и vertical auto layouts

#### Instance Features
- **Instance Menu** — улучшенное меню выбора компонентов:
  - Search by name
  - Component thumbnails
  - Hierarchical navigation
  - Recently used components
  - Keyboard shortcuts for quick access
- **Preferred Values** — рекомендуемые значения для instance swap

#### Nested Component Swapping
- **Swap Nested Instances** — замена компонентов на любом уровне вложенности
- **Deep Instance Swap** — Cmd+click для доступа к вложенным компонентам

---

### Месяцы 24-28: Переменные и токены

#### Variables
- **Color Variables** — переменные для цветов
  - Solid color values (#HEX, RGB, HSL)
  - Aliasing (ссылка на другую переменную)
- **Number Variables** — числовые переменные
  - Whole numbers и decimals
  - Units: px, %, em, rem (для документации)
- **String Variables** — текстовые переменные
  - Font family names
  - Text content
- **Boolean Variables** — логические переменные (true/false)
  - Layer visibility control

#### Variable Collections
- **Create Collection** — создание коллекции переменных
- **Collection Organization** — группировка переменных по назначению
- **Collection Naming** — именование с использованием слешей (Primitives/Colors/Blue)
- **Collection Description** — описание назначения коллекции

#### Modes
- **Create Mode** — создание режима (Light, Dark, etc.)
- **Mode Values** — разные значения переменной для каждого режима
  - Одна переменная, несколько значений
  - Automatic switching based on mode
- **Switch Mode** — переключение между режимами для предпросмотра
- **Mode Naming** — именование режимов (Light, Dark, High Contrast, Compact, etc.)

#### Aliasing
- **Reference Variables** — переменная ссылается на другую переменную
- **Token Hierarchy** — построение иерархии токенов:
  - Primitive tokens (базовые значения)
  - Semantic tokens (по назначению)
  - Component tokens (специфичные для компонентов)
- **Circular Reference Prevention** — система предотвращает циклические ссылки

#### Scoping
- **Scope Variables** — ограничение применения переменных к конкретным свойствам
- **Scope Types** (для number variables):
  - All properties
  - Width and height
  - Gap
  - Padding
  - Corner radius
  - Stroke weight
  - Text size
  - Text line height
  - Text letter spacing

#### Applying Variables
- **Apply to Fills** — применение color variables к заливкам
- **Apply to Strokes** — применение к обводкам
- **Apply to Effects** — применение к цветам эффектов
- **Apply to Text Properties** — применение к размеру, line height, letter spacing
- **Apply to Auto Layout** — применение number variables к padding и gap
- **Apply to Component Properties** — связывание с boolean properties для visibility
- **Apply to Corner Radius** — применение к радиусу углов

#### Variables в Prototyping
- **Set Variable Action** — изменение значения переменной при интеракции
- **Conditional Logic** — условные действия на основе значений переменных
  - If variable = value, then action
  - Multiple conditions (AND, OR)
- **Expressions** — простые выражения с переменными
  - Math operations (+, -, *, /)
  - Comparison (>, <, =, !=)
  - String concatenation

#### Publishing
- **Publish Variables** — публикация переменных в Team Libraries
- **Variable Updates** — обновление значений переменных в опубликованной библиотеке
- **Subscribe to Variable Collections** — подключение коллекций из библиотек

---

## PHASE 6: For Illustrators & Brand Designers (4 месяца)

### Месяцы 28-32: Продвинутые эффекты и векторные инструменты

#### Advanced Pen Tool
- **Full Bezier Control** — полный контроль над кривыми Безье
- **Curvature Control** — точная настройка кривизны
- **Smart Path Completion** — автоматическое замыкание путей

#### Variable Width Tool
- **Variable Width Strokes** — изменение толщины обводки вдоль пути
- **Width Points** — точки контроля толщины на пути
- **Width Profiles** — сохранённые профили переменной толщины
- **Preset Width Profiles** — предустановленные профили (Tapered, etc.)

#### Shape Builder Tool
- **Interactive Shape Building** — интерактивное создание форм из пересечений
- **Click to Merge** — клик для объединения областей
- **Alt+Click to Subtract** — клик с Alt для удаления областей
- **Real-time Preview** — предпросмотр результата при наведении

#### Advanced Vector Editing
- **Multi-edit Vector Nodes** — редактирование нескольких узлов одновременно
- **Lasso Selection** — выделение узлов лассо
- **Mirror Handles (Angle)** — зеркалирование только угла ручек
- **Mirror Handles (Angle + Length)** — зеркалирование угла и длины
- **No Mirroring** — независимое редактирование ручек
- **Split Vector** — разделение векторных сетей на отдельные пути
- **Join Endpoints** — соединение конечных точек путей

#### All Blend Modes
- **Darken Modes**:
  - Darken — затемнение
  - Multiply — умножение
  - Color Burn — затемнение основы
- **Lighten Modes**:
  - Lighten — осветление
  - Screen — экран
  - Color Dodge — осветление основы
  - Add (Linear Dodge) — добавление
- **Contrast Modes**:
  - Overlay — перекрытие
  - Soft Light — мягкий свет
  - Hard Light — жёсткий свет
- **Inversion Modes**:
  - Difference — разница
  - Exclusion — исключение
- **Component Modes**:
  - Hue — цветовой тон
  - Saturation — насыщенность
  - Color — цветность
  - Luminosity — яркость

#### Multiple Shadows
- **Multiple Drop Shadows** — до 8 внешних теней на один объект
- **Multiple Inner Shadows** — до 8 внутренних теней
- **Shadow Stacking** — порядок применения теней
- **Individual Shadow Settings** — независимые настройки для каждой тени
- **Shadow Spread** — расширение/сжатие тени
  - Positive spread (увеличивает тень)
  - Negative spread (уменьшает тень)

#### Advanced Blur
- **Background Blur** — размытие фона за объектом
  - Blur amount
  - Brightness adjustment
  - Saturation adjustment
- **Layer Blur** — размытие всего слоя с эффектами
- **Blur Isolation** — изоляция размытия внутри слоя

#### Noise Effects
- **Noise Effect** — добавление шума к слою
- **Noise Types**:
  - Basic Noise
  - Bilateral Noise
- **Noise Settings**:
  - Size — размер зерна шума
  - Density — плотность шума
  - Primary Color — основной цвет
  - Secondary Color — дополнительный цвет (для Bilateral)
  - Opacity — прозрачность эффекта
- **Noise Blend Mode** — режим наложения шума
- **Multiple Noise Layers** — до 2 эффектов шума

#### Texture Effects
- **Texture Effect** — добавление текстуры к слою
- **Texture Settings**:
  - Size — размер текстуры
  - Intensity — интенсивность эффекта
- **Clip to Layer** — обрезка текстуры по границам слоя

#### Pattern Fills (Advanced)
- **Custom Patterns** — создание пользовательских паттернов
- **Pattern Scale** — масштабирование паттерна
- **Pattern Rotation** — поворот паттерна
- **Pattern Offset** — смещение начала паттерна

#### Advanced Gradients
- **Multiple Color Stops** — множественные точки цвета в градиенте
- **Color Stop Position** — точное позиционирование точек (0-100%)
- **Color Stop Opacity** — индивидуальная прозрачность каждой точки
- **Gradient Angle** — точный угол градиента (0-360°)
- **Angular Gradient** — конический градиент
- **Diamond Gradient** — ромбовидный градиент

#### Brush Strokes (Figma Draw)
- **Stretch Brush** — кисти, которые растягиваются вдоль пути
- **Scatter Brush** — кисти с разбросом элементов
- **Dynamic Strokes** — динамические обводки с вариациями
- **Custom Brushes** — создание пользовательских кистей
- **Brush Presets** — библиотека предустановленных кистей

#### Text on Path
- **Create Text on Path** — размещение текста вдоль векторного пути
- **Text Path Start Position** — начальная точка текста на пути
- **Text Path Direction** — направление текста (forward/backward)
- **Baseline Offset** — смещение базовой линии от пути

#### Advanced Image Editing
- **Exposure** — настройка экспозиции изображения
- **Contrast** — настройка контрастности
- **Saturation** — настройка насыщенности
- **Temperature** — цветовая температура (warm/cool)
- **Highlights** — коррекция светлых областей
- **Shadows** — коррекция тёмных областей
- **Image Adjustments Layer** — неразрушающие настройки изображения

---

## PHASE 7: For Product Teams (Design + Dev) (4 месяца)

### Месяцы 32-36: Dev Mode и Handoff

#### Dev Mode
- **Toggle Dev Mode** — переключение в режим разработчика
- **Dev Mode Interface** — упрощённый интерфейс для разработчиков
- **Read-only Access** — режим только для просмотра (для dev seats)

#### Inspect Panel
- **Properties Tab** — просмотр свойств выбранного элемента
  - Dimensions (width, height)
  - Position (x, y)
  - Rotation
  - Corner radius
  - Opacity
- **Code Tab** — генерация кода для различных платформ
- **Assets Tab** — доступ к экспортируемым ресурсам

#### Code Generation
- **CSS Code** — генерация CSS кода
  - Layout properties (position, display, flex)
  - Dimensions (width, height)
  - Typography (font-family, font-size, line-height, etc.)
  - Colors (background-color, color, border-color)
  - Shadows (box-shadow)
  - Transforms (rotate, scale)
- **iOS Code** — генерация Swift/SwiftUI кода
  - UIKit snippets
  - SwiftUI views
  - Color assets
  - Typography styles
- **Android Code** — генерация Kotlin/XML кода
  - XML layouts
  - Compose code
  - Color resources
  - Dimension resources
  - Typography (TextAppearance)
- **React Code** — базовая генерация React компонентов
  - JSX structure
  - Inline styles
  - CSS modules

#### Measurements
- **Auto-measurements** — автоматическое отображение расстояний
- **Distance to Siblings** — расстояние до соседних элементов
- **Distance to Parent** — расстояние до границ родителя
- **Spacing Indicators** — визуальные индикаторы отступов
- **Size Indicators** — индикаторы размеров элементов
- **Measurement Units** — переключение единиц измерения (px, pt, dp)

#### Export Settings
- **Mark for Export** — пометка слоёв для экспорта
- **Export Settings per Layer** — индивидуальные настройки экспорта
- **Multiple Scales** — экспорт в разных масштабах:
  - @0.5x
  - @1x (default)
  - @2x
  - @3x
  - @4x
  - Custom scale
- **Format Selection**:
  - PNG (с прозрачностью или без)
  - JPG (с настройкой качества)
  - SVG (outline или code)
  - PDF (векторный формат)
- **Export Suffix** — автоматические суффиксы в названиях (@2x, @3x)
- **Export Presets** — сохранённые настройки экспорта (iOS, Android, Web)

#### Variables в Dev Mode
- **Variable Details** — детальная информация о переменных
- **Variable Code Syntax** — синтаксис переменных для кода
  - CSS variables (--variable-name)
  - iOS tokens
  - Android resources
  - JSON format
- **Suggested Variables** — рекомендации по использованию переменных
- **Variables Table** — таблица всех переменных в коллекции
  - Variable name
  - Current value
  - Mode values
  - References

#### Variables REST API
- **GET /variables** — получение всех переменных файла
- **GET /variable_collections** — получение коллекций переменных
- **Export Variables as JSON** — экспорт в формате JSON
- **Export Variables as Tokens** — экспорт как design tokens
- **Sync with Code Tools** — синхронизация с инструментами разработки
  - Style Dictionary
  - Tokens Studio
  - Custom token pipelines

#### Branching
- **Create Branch** — создание ветки от main file
- **Branch Naming** — именование веток (feature/component-update)
- **Work in Branch** — изолированная работа без влияния на main
- **Branch Comparison** — сравнение изменений с main file
  - Visual diff
  - Changed frames
  - New/deleted components
- **Merge Branch** — слияние ветки в main file
  - Review changes before merge
  - Resolve conflicts
  - Merge options (keep branch changes, keep main changes)
- **Branch Review** — режим просмотра изменений перед слиянием
- **Branch History** — история веток и слияний

#### Plugin API Extensions
- **Export Plugin API** — API для создания custom экспортеров
- **Code Generation Plugins** — плагины для генерации кода
- **Token Export Plugins** — экспорт design tokens через плагины
- **Handoff Automation** — автоматизация передачи дизайнов

---

## PHASE 8: For Enterprises (4 месяца)

### Месяцы 36-40: Enterprise и аналитика

#### Design System Analytics
- **Component Usage Tracking** — отслеживание использования компонентов
  - Usage count по компонентам
  - Most/least used components
  - Detached instances tracking
  - Outdated instances detection
- **Style Usage Tracking** — отслеживание использования стилей
  - Color styles usage
  - Text styles usage
  - Effect styles usage
- **Adoption Metrics** — метрики внедрения дизайн-системы
  - Adoption rate (% файлов использующих систему)
  - Coverage (% компонентов из системы)
  - Consistency score
- **Library Health Dashboard** — дашборд здоровья библиотеки
  - Update lag (время до принятия обновлений)
  - Breaking changes tracking
  - Deprecated components
- **Coverage Reports** — отчёты о покрытии дизайн-системой
  - Files using library
  - Teams using library
  - Component distribution
- **Analytics Exports** — экспорт аналитики в CSV/JSON
- **Historical Data** — исторические данные использования
- **Custom Reports** — настраиваемые отчёты

#### Organization Management
- **Multiple Teams** — создание нескольких команд внутри организации
  - Team creation and management
  - Team-specific libraries
  - Team permissions
- **Multiple Workspaces** — создание отдельных workspace для команд/проектов
  - Workspace isolation
  - Cross-workspace collaboration
  - Workspace templates
- **Content Ownership** — управление владением контентом
  - All files owned by organization
  - File recovery after user de-provisioning
  - Transfer ownership
- **User Provisioning** — автоматическое добавление пользователей
  - Bulk user import
  - CSV user upload
  - Default team assignment
- **User De-provisioning** — удаление пользователей
  - Automatic file transfer
  - Access revocation
  - Seat reallocation

#### Security & Governance
- **SCIM API** — автоматическое управление пользователями
  - Create users via identity provider
  - Update user roles
  - Deactivate users
  - Sync with Active Directory, Okta, etc.
- **SSO Integration (SAML)** — единый вход
  - SAML 2.0 support
  - Identity provider integration
  - Automatic role assignment
  - Just-in-time provisioning
- **Advanced Permissions** — детальные права доступа
  - Project-level permissions
  - File-level permissions
  - Library publishing restrictions
  - Guest access controls
  - External sharing controls
- **Audit Logs** — логи всех действий
  - User actions (create, edit, delete)
  - File access logs
  - Permission changes
  - Export actions
  - API calls
  - Log retention (90 days+)
  - Log export (CSV, JSON, SIEM integration)
- **Data Residency Options** — выбор региона хранения данных
  - US data centers
  - EU data centers
  - Custom locations (enterprise+)
- **Compliance** — соответствие стандартам
  - SOC 2 Type II
  - GDPR compliance
  - CCPA compliance
  - ISO 27001

#### Advanced Libraries
- **Admin-recommended Libraries** — библиотеки, рекомендованные администратором
  - Designation at workspace/org level
  - Badge display in UI
  - Priority in search
- **Default Libraries** — автоматическое подключение библиотек
  - Enable by default for workspace
  - Automatic subscription for new files
  - Mandatory libraries (cannot be disabled)
- **Library Badges** — визуальные индикаторы статуса библиотек
  - Official badge
  - Deprecated badge
  - Beta badge
  - Custom badges
- **Extended Collections** — расширенные коллекции для multi-brand
  - Multiple brand systems in one org
  - Brand-specific variables
  - Cross-brand component sharing
  - Brand switching

#### Shared Fonts
- **Organization Fonts** — загрузка шрифтов для организации
  - Upload custom fonts
  - Available to all editors
  - Font licensing management
  - Font versioning
- **Font Library Management** — управление библиотекой шрифтов
  - Font organization
  - Font activation/deactivation
  - Usage tracking

#### Version Control
- **Named Versions** — именованные версии файлов
  - Version naming (v1.0, Final, Production)
  - Version descriptions
  - Milestone tagging
- **Version History Extended** — расширенная история версий
  - Unlimited history (enterprise)
  - Long-term archive
  - Version comparison
  - Restore any version

#### Advanced Collaboration
- **Guest Access Controls** — контроль гостевого доступа
  - Guest invitation approval
  - Guest expiration dates
  - Guest permission restrictions
- **External Sharing Controls** — контроль внешнего доступа
  - Disable public links
  - Domain whitelisting
  - Link expiration
  - Password requirements
- **Observation Mode** — режим наблюдения
  - View without cursor visibility
  - Silent mode
  - Screen recording safe
- **Session Recording** — запись сессий (для compliance)

#### Plugin Management
- **Organization Plugin Management** — управление плагинами
  - Approve/block plugins
  - Plugin whitelist
  - Plugin usage tracking
  - Custom plugin deployment
- **Private Plugin Repository** — приватный репозиторий плагинов
  - Internal plugins only
  - Version control for plugins
  - Secure plugin distribution

#### Support & SLA
- **Priority Support** — приоритетная поддержка
  - Dedicated account manager
  - 24/7 support access
  - Priority bug fixes
- **SLA Guarantees** — гарантии уровня обслуживания
  - 99.9% uptime guarantee
  - Response time guarantees
  - Compensation for downtime

#### Training & Onboarding
- **Enterprise Training Programs** — программы обучения
  - On-site training
  - Webinar training
  - Custom training materials
  - Certification programs
- **Onboarding Assistance** — помощь во внедрении
  - Dedicated onboarding specialist
  - Migration assistance
  - Best practices consultation
  - Design system setup help