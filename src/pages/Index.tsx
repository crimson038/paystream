import { Hero } from '@/components/Hero';
import { Subscriptions } from '@/components/Subscriptions';
import { Navigation } from '@/components/Navigation';

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      <div className="pt-16">
        <Hero />
        <Subscriptions />
      </div>
    </div>
  );
};

export default Index;
