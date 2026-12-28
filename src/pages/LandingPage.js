import ReturnToCar from '../components/ReturnToCar';
import {Photo} from '../components/Editorial';
import React from 'react';
import {Link} from 'react-router-dom';
import {PublicNavbar} from '../components/Navbar';
import {useAuth} from '../state/AuthContext';
import BayScene from '../components/BayScene';

export default function LandingPage(){
 const {user}=useAuth();
 return <div className="welcome">
  <PublicNavbar/>
  <main>
   <section className="bound highway">
    <svg className="cutout" width="0" height="0" aria-hidden="true"><defs><clipPath id="garage-cut" clipPathUnits="objectBoundingBox">
     <path d="M .035 0 H 1 V 1 H .035 Q 0 1 0 .94 V .74 Q 0 .68 .035 .68 H .16 Q .19 .68 .19 .63 V .51 Q .19 .46 .22 .46 H .29 Q .32 .46 .32 .41 V .31 Q .32 .26 .29 .26 H .23 Q .20 .26 .20 .21 V .15 Q .20 .10 .17 .10 H .035 Q 0 .10 0 .05 Q 0 0 .035 0Z"/>
    </clipPath></defs></svg>
    <img src="/studio/garage.webp" alt="Cars parked in a sunlit concrete garage" fetchPriority="high"/>
    <div className="highway-copy">
     <h1>Park smarter.<br/>Walk back easy.</h1>
     <p>Choose an exact parking bay, compare rates and save a landmark for the walk back to your car.</p>
     <div className="d-flex flex-wrap gap-2">
      <Link className="btn btn-secondary" to={user&&user.role!=='commuter'?'/dashboard':'/commuter/find-parking'}>{user&&user.role!=='commuter'?'Dashboard':'Find parking'}</Link>
      <Link className="btn pin-link" to="/event">Plan event parking ↗</Link>
      <Link className="btn btn-primary" to="/demo">Try live demo ↗</Link>
     </div>
    </div>
   </section>
   <nav className="bound photo-nav" aria-label="Parking services">
    <a href="#return"><img src="/studio/parked.webp" alt=""/><span>Find my car</span><i className="bi bi-arrow-right"/></a>
    <Link to={user&&user.role!=='commuter'?'/dashboard':'/commuter/find-parking'}><img src="/studio/structure.webp" alt=""/><span>{user&&user.role!=='commuter'?'Dashboard':'Reserve a bay'}</span><i className="bi bi-arrow-right"/></Link>
    <Link to={user?'/dashboard':'/register?role=owner'}><img src="/studio/lane.webp" alt=""/><span>{user?'My dashboard':'List your space'}</span><i className="bi bi-arrow-right"/></Link>
   </nav>
   <div className="bound trip-tools" id="return">
    <div><span className="road-tag">01 / On foot</span><h2>Where did I park?</h2><p>Save a landmark underground or drop a GPS pin outdoors. You can use this tool without a booking.</p><ReturnToCar/></div>
    <div><span className="road-tag">02 / Before arrival</span><h2>Try the garage view</h2><p>Drag the model to rotate it. Switch between the two sample bays to see how to find your space.</p>
     <div className="model-stage"><div className="instrument"><span><i className="bi bi-box"/> Interactive preview</span><span>Level 01</span></div><BayScene/></div>
    </div>
   </div>
   <section id="how-it-works" className="bound steps">
    <p className="section-code">03 / The journey</p><h2>From search to arrival</h2>
    <div>{[['map','Find a garage','Compare nearby locations, rates and opening hours.'],['p-square','Pick your bay','Choose a floor, a time window and a space for your car.'],['qr-code-scan','Show your pass','Open your booking at the entrance for the attendant to scan.']].map(([icon,title,copy],i)=><article key={icon}><div className="step-image"><Photo name={['city','rows','valet'][i]} alt={['Traffic crossing the city at dusk','A row of parked cars','An attendant holding out a car key'][i]}/></div><i className={'bi bi-'+icon}/><small>0{i+1}</small><h3>{title}</h3><p>{copy}</p></article>)}</div>
   </section>
   <section className="bound host"><Photo name="deck" wide/><div><p className="section-code">04 / For operators</p><h2>Have spaces to share?</h2><p>Set your rates, manage arrivals and track earnings in one place.</p></div><Link className="btn btn-primary" to={user?'/dashboard':'/register?role=owner'}>{user?'Open dashboard':'List your space'} ↗</Link></section>
  </main>
  <footer className="bound">© ParkingSpot <Link to={user?'/dashboard':'/login'}>{user?'Dashboard':'Sign in'}</Link></footer>
 </div>
}
