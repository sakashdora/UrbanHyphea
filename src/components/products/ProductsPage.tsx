import { ConversionBanner } from '../ConversionBanner';
import { ProductHero } from './ProductHero';
import { ProductMission } from './ProductMission';
import { ProductCategories } from './ProductCategories';
import { ProductPrototypes } from './ProductPrototypes';

interface ProductsPageProps {
  onNavigate: (pageId: string) => void;
  onExploreApplications: () => void;
  onInquireMaterial: (materialId: string) => void;
}

export function ProductsPage({ onNavigate, onInquireMaterial, onExploreApplications }: ProductsPageProps) {
  const discussProject = () => onNavigate('contact');

  return (
    <>
      <ProductHero
        onExploreClick={onExploreApplications}
        onDiscussProject={discussProject}
      />
      <ProductMission />
      <ProductCategories onLearnMoreClick={onInquireMaterial} />
      <ProductPrototypes onInquire={onInquireMaterial} />
      <ConversionBanner onGetInTouch={discussProject} />
    </>
  );
}
