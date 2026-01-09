import axios from 'axios';
import { useEffect, useState } from 'react';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    
    useEffect(() => {
        const merchant = JSON.parse(localStorage.getItem('merchant'));
        if (merchant) {
            fetchTransactions(merchant);
        }
    }, []);

    const fetchTransactions = async (merchant) => {
        // Need an endpoint to list payments. 
        // I'll add GET /api/v1/merchant/payments to backend.
        try {
            const response = await axios.get('http://localhost:8000/api/v1/merchant/payments', {
                headers: {
                    'X-Api-Key': merchant.api_key,
                    'X-Api-Secret': merchant.api_secret
                }
            });
            setTransactions(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <div className="container">
            <h2>Transactions</h2>
            <div className="card">
                <table data-test-id="transactions-table">
                    <thead>
                        <tr>
                        <th>Payment ID</th>
                        <th>Order ID</th>
                        <th>Amount</th>
                        <th>Method</th>
                        <th>Status</th>
                        <th>Created</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map(tx => (
                            <tr key={tx.id} data-test-id="transaction-row" data-payment-id={tx.id}>
                                <td data-test-id="payment-id">{tx.id}</td>
                                <td data-test-id="order-id">{tx.order_id}</td>
                                <td data-test-id="amount">{tx.amount}</td>
                                <td data-test-id="method">{tx.method}</td>
                                <td data-test-id="status">{tx.status}</td>
                                <td data-test-id="created-at">{new Date(tx.created_at).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Transactions;
