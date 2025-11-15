import React, { useState, useCallback } from 'react';
import { DataProvider, useData } from './context/DataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Dashboard } from './components/Dashboard';
import { Settings } from './components/Settings';
import { Navigation } from './components/Navigation';
import { SubscriptionForm, Modal } from './components/SubscriptionForm';
import { ConfirmationDialog } from './components/Dialogs';
import { Subscription, ToastMessage } from './types';
import { ToastContainer } from './components/Toast';
import { Auth } from './components/Auth';

const AppContent = () => {
  const { addSubscription, updateSubscription, deleteSubscription, error } = useData();
  const [activeView, setActiveView] = useState<'dashboard' | 'settings'>('dashboard');
  
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((message: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);
  
  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };
  
  React.useEffect(() => {
    if(error) {
        addToast(error, 'error');
    }
  }, [error, addToast]);


  const handleAdd = () => setAddModalOpen(true);
  
  const handleEdit = (sub: Subscription) => {
    setSelectedSubscription(sub);
    setEditModalOpen(true);
  };

  const handleDelete = (sub: Subscription) => {
    setSelectedSubscription(sub);
    setDeleteDialogOpen(true);
  };
  
  const handleSaveSubscription = (subscriptionData: Omit<Subscription, 'id'> | Subscription) => {
    let success = false;
    if ('id' in subscriptionData) {
      // Update
      success = updateSubscription(subscriptionData);
      if (success) addToast('Subscription updated successfully!', 'success');
    } else {
      // Add
      success = addSubscription(subscriptionData);
      if (success) addToast('Subscription added!', 'success');
    }

    if (!success) {
      addToast('Operation failed. Please try again.', 'error');
    }
    
    setAddModalOpen(false);
    setEditModalOpen(false);
  };

  const confirmDelete = () => {
    if (selectedSubscription) {
      if (deleteSubscription(selectedSubscription.id)) {
        addToast('Subscription deleted.', 'success');
      } else {
        addToast('Failed to delete subscription.', 'error');
      }
      setDeleteDialogOpen(false);
      setSelectedSubscription(null);
    }
  };

  return (
    <div className="min-h-screen text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-gray-900">
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
      <Navigation activeView={activeView} setActiveView={setActiveView} onAdd={handleAdd} />
      <main className="md:pl-64 pb-16 md:pb-0">
        {activeView === 'dashboard' && <Dashboard onAdd={handleAdd} onEdit={handleEdit} onDelete={handleDelete} />}
        {activeView === 'settings' && <Settings />}
      </main>

      <Modal isOpen={isAddModalOpen || isEditModalOpen} onClose={() => {setAddModalOpen(false); setEditModalOpen(false);}}>
        <SubscriptionForm
          onSave={handleSaveSubscription}
          onClose={() => {setAddModalOpen(false); setEditModalOpen(false);}}
          subscriptionToEdit={isEditModalOpen ? selectedSubscription! : undefined}
        />
      </Modal>

      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={confirmDelete}
        title={`Delete "${selectedSubscription?.name}"?`}
        description="This action cannot be undone. All data for this subscription will be permanently removed."
      />
      
      <footer className="md:pl-64 text-center p-4 text-xs text-gray-400 dark:text-gray-500">
        Privacy-first subscription tracking. All data is stored on your device.
      </footer>
    </div>
  );
};

const AppWithAuth = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
      return (
          <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900">
              <span className="text-2xl" role="img" aria-label="money bag emoji">💰</span>
          </div>
      );
  }

  if (!isAuthenticated) {
      return <Auth />;
  }

  return (
      <DataProvider>
          <AppContent />
      </DataProvider>
  );
};

const App = () => (
  <AuthProvider>
    <AppWithAuth />
  </AuthProvider>
);

export default App;