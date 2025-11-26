import React from 'react';
import { useQuery } from '@apollo/client';
import { GET_ALL_TRANSACTIONS } from '../graphql/queries';

const TransactionList = () => {
  const { loading, error, data } = useQuery(GET_ALL_TRANSACTIONS);

  if (loading) return <p>Chargement des transactions...</p>;
  if (error) return <p>Erreur : {error.message}</p>;

  return (
    <div>
      <h2>Historique des Transactions</h2>
      {data.allTransactions.map((transaction) => (
        <div key={transaction.id} className="border p-4 mb-4 rounded shadow bg-white">
          <p>ID: {transaction.id}</p>
          <p>Type: {transaction.type}</p>
          <p>Montant: {transaction.montant}€</p>
          <p>Date: {new Date(transaction.date).toLocaleDateString()}</p>
          <p>Compte ID: {transaction.compte.id}</p>
          <p>Solde Compte: {transaction.compte.solde}€</p>
          <p>Type Compte: {transaction.compte.type}</p>
        </div>
      ))}
    </div>
  );
};

export default TransactionList;
