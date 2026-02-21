import './Page.css';

import { useEffect, useState } from 'react';

import figure1 from '../assets/images/Miku_figure(1).png';
import figure2 from '../assets/images/Miku_figure(2).png';
import file1 from '../assets/images/Miku_file(1).png';
import file2 from '../assets/images/Miku_file(2).png';
import keyring1 from '../assets/images/Miku_keyring(1).png';
import keyring2 from '../assets/images/Miku_keyring(2).png';
import keyring3 from '../assets/images/Miku_keyring(3).png';
import stand1 from '../assets/images/Miku_stand(1).png';
import stand2 from '../assets/images/Miku_stand(2).png';
import stand3 from '../assets/images/Miku_stand(3).png';
import stand4 from '../assets/images/Miku_stand(4).png';
import stand5 from '../assets/images/Miku_stand(5).png';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import type { ApiResponse, ProductCatalogItem, ProductCatalogResponse } from '../types/types';

const PRODUCT_IMAGE_MAP: Record<string, string> = {
  'figure-1': figure1,
  'figure-2': figure2,
  'stand-1': stand1,
  'stand-2': stand2,
  'stand-3': stand3,
  'stand-4': stand4,
  'stand-5': stand5,
  'keyring-1': keyring1,
  'keyring-2': keyring2,
  'keyring-3': keyring3,
  'file-1': file1,
  'file-2': file2,
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('ko-KR').format(price);
};

const ProductPage = () => {
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [products, setProducts] = useState<ProductCatalogItem[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products');
        if (!response.ok) {
          throw new Error('상품 목록을 불러오지 못했습니다.');
        }

        const payload = (await response.json()) as ApiResponse<ProductCatalogResponse | null>;
        if (payload.status !== 200 || !payload.data) {
          throw new Error(payload.message || '상품 목록을 불러오지 못했습니다.');
        }

        setProducts(payload.data.products);
      } catch (error) {
        if (error instanceof Error) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage('알 수 없는 오류가 발생했습니다.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts().catch(() => {
      setErrorMessage('상품 데이터를 불러오지 못했습니다.');
      setIsLoading(false);
    });
  }, []);

  return (
    <Section tight aria-label="상품 페이지">
      <Container>
        <section className="page">
          <header className="page-head">
            <h1 className="page__title">오늘의 KUZI 상품</h1>
            <p className="page__description">다양한 등급의 복권 상품을 확인하고 원하는 굿즈를 노려보세요.</p>
          </header>

          {errorMessage ? (
            <p className="lottery-status lottery-status--error" role="alert">
              {errorMessage}
            </p>
          ) : null}

          {isLoading ? (
            <p className="lottery-status">상품을 준비하는 중입니다...</p>
          ) : (
            <div className="product-grid">
              {products.map((item) => {
                const imageSrc = PRODUCT_IMAGE_MAP[item.imageKey] ?? figure1;

                return (
                  <article className="product-card" key={item.id}>
                    <div className="product-card__image-wrap">
                      <img className="product-card__image" src={imageSrc} alt={`${item.name} 상품 이미지`} loading="lazy" />
                    </div>
                    <p className="product-card__series">{item.series}</p>
                    <strong>{item.grade}상 · {item.name}</strong>
                    <p className="meta">재고 {item.qty}개</p>
                    <p className="meta">가격 {formatPrice(item.price)}원</p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </Container>
    </Section>
  );
};

export default ProductPage;
