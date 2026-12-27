# Diagramme de classes

```mermaid
classDiagram
  class User {
    +ObjectId id
    +string name
    +string email
    +string passwordHash
    +Role role
  }
  class ClassRoom {
    +ObjectId id
    +string name
    +string description
    +string code
    +string teacherId
    +string[] memberIds
    +Invitation[] invitations
  }
  class Invitation {
    +string userId
    +string email
    +string status
  }
  class Quiz {
    +ObjectId id
    +string classId
    +string teacherId
    +string title
    +string description
    +string status
    +Question[] questions
  }
  class Question {
    +ObjectId id
    +string type
    +string statement
    +number points
    +string[] choices
    +string[] correctChoices
    +boolean multiple
    +string correctionInstructions
  }
  class Attempt {
    +ObjectId id
    +string quizId
    +string classId
    +string teacherId
    +string learnerId
    +string status
    +number totalPoints
    +number maxPoints
    +number percentage
    +AttemptAnswer[] answers
  }
  class AttemptAnswer {
    +string questionId
    +string[] selectedChoices
    +string text
    +number points
    +string comment
    +boolean graded
  }
  class Role {
    <<enumeration>>
    FORMATEUR
    APPRENANT
  }
  User --> Role
  User "1" --> "0..*" ClassRoom : enseigne
  ClassRoom "1" *-- "0..*" Invitation
  ClassRoom "1" --> "0..*" User : membres
  ClassRoom "1" --> "0..*" Quiz
  Quiz "1" *-- "1..*" Question
  Quiz "1" --> "0..*" Attempt
  User "1" --> "0..*" Attempt : apprenant
  Attempt "1" *-- "1..*" AttemptAnswer
```

Les questions et les réponses sont stockées dans leurs documents parents comme sous-documents Mongoose. Les IDs des comptes, classes et quiz sont conservés comme références simples.
