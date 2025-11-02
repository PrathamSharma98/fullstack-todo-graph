import React from 'react';
import GraphPlayground from './components/GraphPlayground';

export default function App(){
  return (
    <div style={{ padding: 20 }}>
      <h1> Graph Playground</h1>
      <GraphPlayground />
      {/* You can also import and render Todo components here */}
    </div>
  );
}
