import Cards from './cards';
import { getPortfolioWorksList } from '@/webContents/portfolioPageCopy';

export default async function PortfolioLists() {
    const worksList = await getPortfolioWorksList();
    return <Cards CardList={worksList} />;
}
