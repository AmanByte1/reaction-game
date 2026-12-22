import {Component, useEffect} from 'react';

function ReadySignal({children}) {
  useEffect(() => { window.reactionStartup?.ready(); }, []);
  return children;
}

// A render failure in one game must not turn the entire arcade into a blank
// page. Retrying remounts that route without touching saved scores.
class GameErrorBoundary extends Component {
  state = {failed:false,attempt:0};
  heading = null;

  static getDerivedStateFromError() {
    return {failed:true};
  }
  componentDidCatch(error, info) {
    console.error('Reaction Arcade game error',error,info);
    window.reactionStartup?.ready();
    this.heading?.focus({preventScroll:true});
  }
  retry = () => {
    this.setState(state => ({failed:false,attempt:state.attempt+1}));
  };
  browse = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('game');
    window.history.replaceState(window.history.state,'',url.href);
    this.retry();
  };
  render() {
    if (!this.state.failed) return <ReadySignal key={this.state.attempt}>{this.props.children}</ReadySignal>;
    return <main className="ra-boot-screen" data-state="error">
      <section className="ra-boot-card" role="alert" aria-labelledby="ra-game-error-title">
        <p className="ra-boot-brand">Reaction Arcade</p>
        <h1 id="ra-game-error-title" className="ra-boot-title" tabIndex="-1" ref={node => {this.heading=node;}}>Something interrupted this game</h1>
        <p className="ra-boot-message">You can restart the game, or return to the arcade and choose another one. Your existing saved scores and favorites have not been cleared.</p>
        <div className="ra-boot-actions">
          <button className="ra-boot-button" type="button" onClick={this.retry}>Try again</button>
          <button className="ra-boot-button ra-boot-button-secondary" type="button" onClick={this.browse}>Browse games</button>
        </div>
      </section>
    </main>;
  }
}
export default function StartupBoundary({children}) {
  return <GameErrorBoundary>{children}</GameErrorBoundary>;
}

