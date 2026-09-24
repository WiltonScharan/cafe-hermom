// ============================================================
// Configuração do Firebase do Café Hermom
// ------------------------------------------------------------
// 1. Firebase Console → Configurações do projeto → Seus apps → Web (</>)
// 2. Copie o objeto firebaseConfig e cole os valores abaixo.
// 3. Enquanto apiKey estiver vazio, o app roda em "modo local"
//    (dados salvos só no navegador, sem PIN), bom para testar.
// Obs.: esses valores não são segredo; quem protege os dados são
// as regras do Firestore (firestore.rules) + o PIN.
// ============================================================
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

// E-mail do usuário do café criado no Firebase Authentication.
// A equipe nunca digita esse e-mail: só o PIN de 6 números,
// que é a senha desse usuário.
export const loginEmail = "cafe@igrejahermom.app";
