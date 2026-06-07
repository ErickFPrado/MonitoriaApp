# MonitorIA

Aplicativo mobile de monitoria entre alunos com função blog para perguntas e respostas, desenvolvido com **React Native (Expo)** e **SQLite** para persistência local.

## Funcionalidades

- **Feed de publicações** com categorias: Pergunta, Dica e Material
- **Sistema de respostas** em publicações (Q&A)
- **Monitorias**: alunos podem ofertar sessões de monitoria com horário e contato
- **Perfil do usuário** com estatísticas (publicações, respostas e monitorias)
- **CRUD completo**: criar, ler, editar e excluir publicações, respostas e monitorias
- **Persistência offline** com SQLite via `expo-sqlite`

## Tecnologias

| Tecnologia | Uso |
|---|---|
| React Native + Expo SDK 56 | Framework mobile |
| expo-sqlite | Banco de dados local |
| React Navigation (Stack + Bottom Tabs) | Navegação |
| @expo/vector-icons | Ícones |
| React Context API | Estado global do usuário |

## Estrutura do projeto

```
src/
├── constants/theme.js        # Cores, espaçamentos e bordas
├── utils/formatters.js       # Funções de formatação
├── database/schema.js        # Criação das tabelas SQLite
├── contexts/UserContext.js   # Contexto global do usuário
├── navigation/AppNavigator.js
├── components/
│   ├── PostCard.js
│   ├── MonitoriaCard.js
│   └── EmptyState.js
└── screens/
    ├── OnboardingScreen.js
    ├── FeedScreen.js
    ├── PostDetailScreen.js
    ├── CreateEditPostScreen.js
    ├── MonitoriaScreen.js
    ├── CreateMonitoriaScreen.js
    └── ProfileScreen.js
```

## Como rodar

```bash
npm install
npx expo start
```

Escaneie o QR code com o aplicativo **Expo Go** no celular.

## Banco de dados

Tabelas SQLite:

- **settings** — perfil do usuário (chave-valor)
- **posts** — publicações do feed (id, title, content, category, author\_name, created\_at, updated\_at)
- **answers** — respostas às publicações (id, post\_id, content, author\_name, created\_at)
- **monitorias** — ofertas de monitoria (id, subject, description, schedule, contact, author\_name, created\_at)
