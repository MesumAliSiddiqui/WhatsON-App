// App.jsx
import React from 'react';
import { Provider } from 'react-redux';
// CHANGER HERE: Add curly braces around store
import { store } from './src/store'; 
import AppNavigator from './src/navigation/AppNavigator';

const App = () => {
  return (
    <Provider store={store}>
      <AppNavigator />
    </Provider>
  );
};

export default App;