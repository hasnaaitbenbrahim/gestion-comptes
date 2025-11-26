import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { ADD_TRANSACTION } from '../graphql/mutations';
import { GET_ALL_COMPTES } from '../graphql/queries';

const TransactionForm = () => {
  const [type, setType] = useState('DEPOT');
  const [montant, setMontant] = useState('');
  const [compteId, setCompteId] = useState('');

  const { loading, error, data } = useQuery(GET_ALL_COMPTES);
  const [addTransaction] = useMutation(ADD_TRANSACTION);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addTransaction({
        variables: {
          transactionRequest: {
            type,
            montant: parseFloat(montant),
            compteId,
          },
        },
      });
      setType('DEPOT');
      setMontant('');
      setCompteId('');
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la transaction :', error);
    }
  };

  if (loading) return <p>Chargement des comptes...</p>;
  if (error) return <p>Erreur : {error.message}</p>;

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow">
      <label className="block mb-2">
        Type de transaction :
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          required
          className="border rounded p-1 w-full"
        >
          <option value="DEPOT">Dépôt</option>
          <option value="RETRAIT">Retrait</option>
        </select>
      </label>
      <label className="block mb-2">
        Montant :
        <input
          type="number"
          value={montant}
          onChange={(e) => setMontant(e.target.value)}
          required
          placeholder="Entrez le montant"
          className="border rounded p-1 w-full"
        />
      </label>
      <label className="block mb-2">
        Compte :
        <select
          value={compteId}
          onChange={(e) => setCompteId(e.target.value)}
          required
          className="border rounded p-1 w-full"
        >
          <option value="">Sélectionnez un compte</option>
          {data.allComptes.map((compte) => (
            <option key={compte.id} value={compte.id}>
              {compte.type} - {compte.id}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
      >
        Ajouter la transaction
      </button>
    </form>
  );
};

export default TransactionForm;
