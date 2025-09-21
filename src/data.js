// src/data.js
export const mockProjectsData = [
  {
    id: '1',
    conversationId: 1001,
    title: 'Reforestación en el Parque Urbano',
    leader: 'Ing. Ana Paredes',
    category: 'Medio Ambiente',
    participants: 25,
    registeredParticipants: 18,
    hours: 40,
    description: 'Campaña de plantación de 500 árboles nativos...',
    image: 'https://placehold.co/600x400/A8D5BA/333333?text=Reforestaci%C3%B3n',
  },
  // Agrega más proyectos si los tienes
];

export const mockUsersData = [
  {
    id: '101',
    name: 'Juan Pérez',
    email: 'juan.perez@ueb.edu.bo',
    university: 'Universidad Evangélica Boliviana',
    avatar: 'https://placehold.co/100x100/E0E0E0/333333?text=JP',
    totalHours: 125,
    completedProjects: 3,
    role: 'user',
  },
  // Agrega más usuarios si los tienes
];

export const mockConversations = [
  {
    id: '1001',
    name: 'Ana Paredes',
    avatar: 'https://placehold.co/100x100/E0E0E0/333333?text=AP',
    lastMessage: 'Hola, ¿cómo va el proyecto?',
    unread: 2,
  },
  // Agrega más conversaciones si las tienes
];