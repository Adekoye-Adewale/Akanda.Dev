import React from 'react'
import Image from 'next/image'
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";
import { SubTitle, Title } from '../text'
import Slider from './slider'
import style from './projectPage.module.css'
import PriBtn from '../btn/priBtn';

export default function MainContent({ mainWorksCopy, imgList }) {
    return (
        <section className={`${style.main__copy__content__sec}`}>
            <Left 
                mainWorksCopy={mainWorksCopy}
            />
            <Right 
                imgList={imgList}
            />
        </section>
    )
}

const richTextOptions = {
    renderNode: {
        'embedded-asset-block': (node) => {
            const fields = node?.data?.target?.fields;
            const file = fields?.file;
            if (!file?.url) return null;
            const src = file.url.startsWith('//') ? `https:${file.url}` : file.url;
            const width = file.details?.image?.width || 1200;
            const height = file.details?.image?.height || 675;
            const alt = fields?.description || fields?.title || 'Project illustration';
            return (
                <figure style={{ margin: '1.5rem 0' }}>
                    <Image
                        src={src}
                        alt={alt}
                        width={width}
                        height={height}
                        style={{ width: '100%', height: 'auto', borderRadius: '10px' }}
                    />
                </figure>
            );
        },
    },
};

const Left = ({ mainWorksCopy }) => {
    const { title, serviceProvided, objectiveSummary, mainService, mainDescription, techList, link } = mainWorksCopy

    const summary = objectiveSummary ? documentToReactComponents(objectiveSummary, richTextOptions) : null;
    const description = mainDescription ? documentToReactComponents(mainDescription, richTextOptions) : null;

    return (
        <div className={style.left__content__sec}>
            <div>
                <Title 
                    title={`${title} ${serviceProvided}`}
                />
                <div>
                    {summary}
                </div>
            </div>
            <div>
                <SubTitle 
                    subTitle={mainService}
                />
                <div>
                    {description}
                </div>
            </div>
            <div>
                <SubTitle 
                    subTitle={"Tech Stack & Major Plugins"}
                />
                <ul>
                    {techList.map(( list, index ) => (
                        <li 
                            key={index}
                        >
                            {list}
                        </li>
                    ))}
                </ul>
            </div>
            <div>
                <PriBtn 
                    text={"Visit Site"} 
                    href={link}
                    target={"_blank"}
                />
            </div>
        </div>
    )
}

const Right = ({ imgList }) => {
    return (
        <div className={`${style.right__content__sec} portfolio__page__slider`}>
            <Slider 
                imgList={imgList}
            />
        </div>
    )
}