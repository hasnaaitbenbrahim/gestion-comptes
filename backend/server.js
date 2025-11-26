const express = require('express');
const { ApolloServer, gql } = require('apollo-server-express');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');

const app = express();
const PORT = 4000;

// Enable CORS
app.use(cors());

// Mock data
let comptes = [
  {
    id: '1',
    solde: 1500,
    dateCreation: new Date('2023-01-15').toISOString(),
    type: 'COURANT',
  },
  {
    id: '2',
    solde: 5000,
    dateCreation: new Date('2023-02-20').toISOString(),
    type: 'EPARGNE',
  },
];

let transactions = [
  {
    id: '1',
    type: 'DEPOT',
    montant: 500,
    date: new Date('2023-06-01').toISOString(),
    compteId: '1',
  },
  {
    id: '2',
    type: 'RETRAIT',
    montant: 200,
    date: new Date('2023-06-05').toISOString(),
    compteId: '1',
  },
  {
    id: '3',
    type: 'DEPOT',
    montant: 1000,
    date: new Date('2023-06-10').toISOString(),
    compteId: '2',
  },
];

// GraphQL Schema
const typeDefs = gql`
  enum TypeCompte {
    COURANT
    EPARGNE
  }

  enum TypeTransaction {
    DEPOT
    RETRAIT
  }

  type Compte {
    id: ID!
    solde: Float!
    dateCreation: String!
    type: TypeCompte!
  }

  type Transaction {
    id: ID!
    type: TypeTransaction!
    montant: Float!
    date: String!
    compte: Compte!
  }

  type SoldeStats {
    count: Int!
    sum: Float!
    average: Float!
  }

  type TransactionStats {
    count: Int!
    sumDepots: Float!
    sumRetraits: Float!
  }

  input CompteRequest {
    solde: Float!
    type: TypeCompte!
  }

  input TransactionRequest {
    type: TypeTransaction!
    montant: Float!
    compteId: ID!
  }

  type Query {
    allComptes: [Compte!]!
    compteById(id: ID!): Compte
    totalSolde: SoldeStats!
    findCompteByType(type: TypeCompte!): [Compte!]!
    compteTransactions(id: ID!): [Transaction!]!
    allTransactions: [Transaction!]!
    transactionStats: TransactionStats!
  }

  type Mutation {
    saveCompte(compte: CompteRequest!): Compte!
    deleteCompte(id: ID!): Boolean!
    addTransaction(transactionRequest: TransactionRequest!): Transaction!
  }
`;

// Resolvers
const resolvers = {
  Query: {
    allComptes: () => comptes,
    compteById: (_, { id }) => comptes.find((c) => c.id === id),
    totalSolde: () => {
      const count = comptes.length;
      const sum = comptes.reduce((acc, c) => acc + c.solde, 0);
      const average = count > 0 ? sum / count : 0;
      return { count, sum, average };
    },
    findCompteByType: (_, { type }) => comptes.filter((c) => c.type === type),
    compteTransactions: (_, { id }) => {
      return transactions
        .filter((t) => t.compteId === id)
        .map((t) => ({
          ...t,
          compte: comptes.find((c) => c.id === t.compteId),
        }));
    },
    allTransactions: () => {
      return transactions.map((t) => ({
        ...t,
        compte: comptes.find((c) => c.id === t.compteId),
      }));
    },
    transactionStats: () => {
      const count = transactions.length;
      const sumDepots = transactions
        .filter((t) => t.type === 'DEPOT')
        .reduce((acc, t) => acc + t.montant, 0);
      const sumRetraits = transactions
        .filter((t) => t.type === 'RETRAIT')
        .reduce((acc, t) => acc + t.montant, 0);
      return { count, sumDepots, sumRetraits };
    },
  },

  Mutation: {
    saveCompte: (_, { compte }) => {
      const newCompte = {
        id: uuidv4(),
        ...compte,
        dateCreation: new Date().toISOString(),
      };
      comptes.push(newCompte);
      return newCompte;
    },
    deleteCompte: (_, { id }) => {
      const index = comptes.findIndex((c) => c.id === id);
      if (index === -1) return false;
      comptes.splice(index, 1);
      return true;
    },
    addTransaction: (_, { transactionRequest }) => {
      const compte = comptes.find((c) => c.id === transactionRequest.compteId);
      if (!compte) throw new Error('Compte not found');

      // Update account balance
      if (transactionRequest.type === 'DEPOT') {
        compte.solde += transactionRequest.montant;
      } else if (transactionRequest.type === 'RETRAIT') {
        if (compte.solde < transactionRequest.montant) {
          throw new Error('Insufficient balance');
        }
        compte.solde -= transactionRequest.montant;
      }

      const newTransaction = {
        id: uuidv4(),
        ...transactionRequest,
        date: new Date().toISOString(),
        compte,
      };
      transactions.push(newTransaction);
      return newTransaction;
    },
  },
};

// Start Apollo Server
const startServer = async () => {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  await server.start();
  server.applyMiddleware({ app });

  app.listen(PORT, () => {
    console.log(`🚀 GraphQL Server running at http://localhost:${PORT}/graphql`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
