import { DataSource } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';

/**
 * kumhomarine.com에서 수집한 상품 이미지 및 htmlDescription 데이터
 * 실행: npx ts-node -r tsconfig-paths/register src/products/products-image-seed-runner.ts
 */

interface ProductImageData {
  name: string;
  image: string;
  htmlDescription?: string;
  extraImages?: string[];
}

const BASE = 'https://www.kumhomarine.com';

const productImageData: ProductImageData[] = [
  // === GPS플로터 어군탐지기 ===
  {
    name: 'HDS PRO 시리즈',
    image: `${BASE}/web/product/big/202412/b02022eedf4c3a8db69f0f4a84bcbff7.jpg`,
    htmlDescription: `
      <div class="product-detail">
        <h2>차세대 HDS® PRO로 더 많이 보고 더 많이 잡으세요</h2>
        <p>초고화질 액티브이미지 HD소나와 라이브타켓2 소나로 물속을 더 선명하게 확인하세요.</p>
        <img src="${BASE}/img/230412_HDSPRO/opt-tit.jpg" alt="HDS PRO 옵션" />
        <img src="${BASE}/img/230412_HDSPRO/pro-imaging-opt-w.jpg" alt="HDS PRO 이미징" />
        <img src="${BASE}/img/230412_HDSPRO/pro-opt-img-01.jpg" alt="HDS PRO 옵션 이미지" />
        <img src="${BASE}/img/230412_HDSPRO/active-imaging-single.jpg" alt="액티브 이미징" />
        <img src="${BASE}/img/230412_HDSPRO/3d-sonar-img-btn.jpg" alt="3D 소나" />
        <img src="${BASE}/img/230412_HDSPRO/plan-tit.jpg" alt="도면" />
        <img src="${BASE}/img/230412_HDSPRO/hds-pro-16-plan.jpg" alt="HDS PRO 16 도면" />
        <img src="${BASE}/img/230412_HDSPRO/hds-pro-12-plan.jpg" alt="HDS PRO 12 도면" />
        <img src="${BASE}/img/230412_HDSPRO/hds-pro-10-plan.jpg" alt="HDS PRO 10 도면" />
        <img src="${BASE}/img/230412_HDSPRO/hds-pro-9-plan.jpg" alt="HDS PRO 9 도면" />
      </div>`,
    extraImages: [
      `${BASE}/web/product/extra/big/202304/d8b60cc8748bd56ecd97efac20f83e47.jpg`,
      `${BASE}/web/product/extra/big/202304/a0f86d9f65f6cf59b48ed6ee5b07eb29.jpg`,
      `${BASE}/web/product/extra/big/202304/82ffc9a430f68f02e0ded44ff74d2264.jpg`,
      `${BASE}/web/product/extra/big/202304/68336ee72c1729ccd21dde1ec05b1e3a.jpg`,
    ],
  },
  {
    name: 'Elite FS 시리즈',
    image: `${BASE}/web/product/big/202412/73e45fad8e2fda60e69803ff3ce063e8.jpg`,
    htmlDescription: `
      <div class="product-detail">
        <h2>Elite FS 시리즈 — 터치형 어군탐지기</h2>
        <p>Elite FS 7/9/12인치 터치형 어군탐지기. 액티브이미징과 라이브소나를 지원합니다.</p>
        <img src="${BASE}/img/elitefs-02-01.jpg" alt="Elite FS 특징 1" />
        <img src="${BASE}/img/elitefs-02-02.jpg" alt="Elite FS 특징 2" />
        <img src="${BASE}/img/activetarget_forward_mfd.webp" alt="액티브 타겟 소나" />
        <img src="${BASE}/img/elitefs-02-06.jpg" alt="Elite FS 디스플레이" />
        <img src="${BASE}/img/elitefs-02-05.jpg" alt="Elite FS 설치" />
        <img src="${BASE}/img/elitefs-02-04.jpg" alt="Elite FS 사양" />
      </div>`,
    extraImages: [
      `${BASE}/web/product/extra/big/202102/75eea37b4317a8bd55ae72d2dff2109d.jpg`,
      `${BASE}/web/product/extra/big/202102/9b2d86e57b54290c95efe73371903e3f.jpg`,
      `${BASE}/web/product/extra/big/202102/60483eb9cc3abe0bbf9e1bbf961fecc9.jpg`,
      `${BASE}/web/product/extra/big/202502/4f3330fe925c510cd825453fbff33cc3.jpg`,
      `${BASE}/web/product/extra/big/202502/ad20fc934f31408210c0169d654ebd35.jpg`,
    ],
  },
  {
    name: '이글 시리즈',
    image: `${BASE}/web/product/big/202412/3db975ad2e9f099b6ee35f3e415255b8.jpg`,
    extraImages: [
      `${BASE}/web/product/small/202412/db7c322f837c79ea179df512fd13ee20.jpg`,
    ],
  },
  {
    name: 'NSS evo3S 시리즈(심라드/SIMRAD)',
    image: `${BASE}/web/product/big/202111/e4a9df2bae0d535bacf98081cd28f2de.jpg`,
    htmlDescription: `
      <div class="product-detail">
        <h2>Simrad NSS evo3S — 차세대 멀티펑션 디스플레이</h2>
        <p>NSS evo3S 시리즈는 다양한 소나와 레이더를 통합하는 올인원 플로터입니다.</p>
        <img src="${BASE}/img/08_NSSevo3S-03-01.jpg" alt="NSS evo3S 특징" />
        <img src="${BASE}/img/p01-03-03-01-new.jpg" alt="NSS evo3S 화면" />
        <img src="${BASE}/img/p01-03-03-02-new.jpg" alt="NSS evo3S 사양" />
        <img src="${BASE}/img/08_NSSevo3S-02-drawing.jpg" alt="NSS evo3S 도면" />
      </div>`,
    extraImages: [
      `${BASE}/web/product/extra/big/202111/d10165f4c126c6b975511d01ce89faf0.jpg`,
      `${BASE}/web/product/extra/big/202111/721911ef70effb1f4b2c37499402211e.jpg`,
      `${BASE}/web/product/extra/big/202111/7f26cbe556c6f532e19174ded41b3bab.jpg`,
    ],
  },
  {
    name: 'GPSMAP 79s',
    image: `${BASE}/web/product/big/202201/63d800d1eb27cbbfa3ab2800039b8dfc.jpg`,
    htmlDescription: `
      <div class="product-detail">
        <h2>Garmin GPSMAP 79s — 방수 휴대용 GPS</h2>
        <p>멀티위성(GPS, GLONASS, Galileo, Beidou) 지원. 내장 나침반. 배터리 최대 19시간. 10,000개 웨이포인트 저장. 한국 정밀 해도 SD카드 포함.</p>
      </div>`,
    extraImages: [
      `${BASE}/web/product/extra/small/202201/88b4db4ae25eaaa99a7e376b6192f926.jpg`,
      `${BASE}/web/product/extra/small/202201/b3ed8152ad10e8ce06e1de29a3598a29.jpg`,
      `${BASE}/web/product/extra/small/202201/3f2377bd5ff56d17789dbb04827e4ebb.jpg`,
      `${BASE}/web/product/extra/small/202201/9b7b1a254e25793eaae755fbf0e568a7.jpg`,
    ],
  },
  {
    name: 'S2009',
    image: `${BASE}/web/product/big/201909/0d0838e6a852cfd4ef910fe99a843a8f.jpg`,
    htmlDescription: `
      <div class="product-detail">
        <h2>Simrad S2009 — 9인치 어군탐지기</h2>
        <p>내장 브로드밴드 사운더 모듈. 피치/롤 보상 기능. 직관적 다이얼 조작으로 모든 선종에 최적화.</p>
        <img src="${BASE}/img/09_s2009-03-01.jpg" alt="S2009 특징" />
        <img src="${BASE}/img/09_s2009-02-01.jpg" alt="S2009 디스플레이" />
        <img src="${BASE}/img/09_s2009-02-02.jpg" alt="S2009 사양" />
        <img src="${BASE}/img/09_s2009-02-03.jpg" alt="S2009 도면" />
      </div>`,
  },

  // === 트롤링모터 ===
  {
    name: 'Recon 해수용',
    image: `${BASE}/web/product/big/202510/1fdfdeca44169780d7a8271864551c37.png`,
    extraImages: [
      `${BASE}/web/product/extra/big/202505/06e8386a8cf811b46cc0c0cc1dc0874b.png`,
      `${BASE}/web/product/extra/big/202505/f0612603ef84231cc0ccd52d64c96d7f.png`,
      `${BASE}/web/product/extra/big/202505/6bebb6e2bc1016a83453d56597fd9b9b.png`,
      `${BASE}/web/product/extra/big/202505/17e1bb659d98b6c4000e59049d36613c.png`,
      `${BASE}/web/product/extra/big/202505/dc1762b339ddbc7f8d264a07d8466c60.png`,
    ],
  },
  {
    name: 'Recon 담수용',
    image: `${BASE}/web/product/big/202510/fc36de6c0905e7947851752be70fc1e1.png`,
    extraImages: [
      `${BASE}/web/product/extra/big/202510/7cc89c4833da0a6cc22c1e777596147b.png`,
      `${BASE}/web/product/extra/big/202510/7975e64fe2e74c1302adebde6c62699d.png`,
      `${BASE}/web/product/extra/big/202510/aeef9ab9a436c12e1255016fed3f0851.png`,
      `${BASE}/web/product/extra/big/202510/613d39098b19793bbc13f6676c28805f.png`,
      `${BASE}/web/product/extra/big/202510/0fd8f58bde185fd95e1d6e5dc245468f.png`,
    ],
  },

  // === 부품 및 액세서리 ===
  {
    name: '안테나 브라켓',
    image: `${BASE}/web/product/medium/201911/0ff48f3c4dcc14e61a27fbaf393972f9.jpg`,
  },
  {
    name: '액티브 이미지 3in1 노즈콘(고스트 트롤링모터용)',
    image: `${BASE}/web/product/medium/202203/2b1ae5596476ccfaefcc3ce23c7159b3.jpg`,
  },
  {
    name: '선체부착형',
    image: `${BASE}/web/product/medium/201911/90bc08afb74db2b1be54d7f07f5b741f.jpg`,
  },
  {
    name: '송수파기 브라켓',
    image: `${BASE}/web/product/medium/201911/e7f8e7224f145665451ab1a56679ad1d.jpg`,
  },
  {
    name: '선체관통형',
    image: `${BASE}/web/product/medium/202507/4205a70f77bab5b39199f2a69333fc91.png`,
  },
  {
    name: '본체 브라켓',
    image: `${BASE}/web/product/medium/202208/0a00cae60ddade981a9b7d3df32d5c60.jpg`,
  },
  {
    name: '액티브이미징 HD 3-in-1',
    image: `${BASE}/web/product/medium/202304/e51c89b2c984ddb94caf6189dde6922f.jpg`,
  },
  {
    name: '이미지소나용 송수파기',
    image: `${BASE}/web/product/medium/201911/044978d16b10fd7151eb3a491dace117.jpg`,
  },
  {
    name: '플러쉬 마운트',
    image: `${BASE}/web/product/medium/20200603/44d03c8edd6e101c2d27f407bcda7375.jpg`,
  },
  {
    name: '액티브타켓 라이브소나',
    image: `${BASE}/web/product/medium/202102/cbe85c45a47b4067f7adf691db34e027.jpg`,
  },
  {
    name: '3D 이미지소나 (StructureScan 3D)',
    image: `${BASE}/web/product/medium/202103/b3e7743a2ed0626a9350595d54948267.jpg`,
  },
  {
    name: '일반 어탐 송수파기',
    image: `${BASE}/web/product/medium/202507/43c962bfeef23036f75700ff28616bee.png`,
  },
  {
    name: '수온센서',
    image: `${BASE}/web/product/medium/201911/85f29ae563bcab086023d86218260fde.jpg`,
  },
  {
    name: '썬커버',
    image: `${BASE}/web/product/medium/20200622/a8b3881041d6bcb0ed88c300adab87fe.jpg`,
  },
  {
    name: '케이블(전원/비디오/이더넷/연장/레이더)',
    image: `${BASE}/web/product/medium/201911/f6dd95d1771ac610fff8a3164af520a9.jpg`,
  },
  {
    name: 'NMEA2000(케이블/센서/엔진인터페이스)',
    image: `${BASE}/web/product/medium/201911/8c2d4d9f376a71fbca3248ef8a004cc1.jpg`,
  },
  {
    name: '본체고정용 마운트',
    image: `${BASE}/web/product/medium/202106/199b6413bd0980fe72a67448b48be405.jpg`,
  },
  {
    name: 'NMEA0183분배기',
    image: `${BASE}/web/product/medium/201911/fbcfd2cff2add77c1e504848dc75d76a.jpg`,
  },
  {
    name: 'NMEA2000신호변환기',
    image: `${BASE}/web/product/medium/201911/bc77003fdabca49bdf3ab5fbbd0b1cb1.jpg`,
  },
  {
    name: 'NMEA0183멀티플렉스',
    image: `${BASE}/web/product/medium/201911/f18640ab6eb828a6c61ac7ecc101a90c.jpg`,
  },

  // === 부품 및 액세서리 (페이지 2) ===
  {
    name: '초음파방오장비(따개비방지장비)',
    image: `${BASE}/web/product/medium/202506/75176f092fa089924111fcb0bd255f01.jpg`,
  },
  {
    name: '전원부',
    image: `${BASE}/web/product/medium/201911/21efeb5ad7bebb0a9c0213152796967d.jpg`,
  },
  {
    name: '레이더 마운트',
    image: `${BASE}/web/product/medium/202206/38bd642e02c5345ed40992c9e25ac99e.jpg`,
  },
  {
    name: '피에조 마이크',
    image: `${BASE}/web/product/medium/202101/ba55c0fe99b4883ed092b206b161be79.jpg`,
  },
  {
    name: '로렌스 스냅백(블루)',
    image: `${BASE}/web/product/medium/202203/02f34dc13b8498e2db786b874feabf8b.jpg`,
  },
  {
    name: '케이블 홀 커버',
    image: `${BASE}/web/product/medium/20200420/98c9174920ef141c58978273dfa5b356.jpg`,
  },
  {
    name: 'NMEA2000/0183 변환기',
    image: `${BASE}/web/product/medium/202111/85846077a98dfc94941821a28c84324c.jpg`,
  },
  {
    name: 'S3100H 소나 모듈',
    image: `${BASE}/web/product/medium/202602/a0ec4ee3e02e34c60a1a80856d9e3966.jpg`,
  },

  // === 레이더 ===
  {
    name: 'K10 / K12 (10/12인치, 36nm돔레이더)',
    image: `${BASE}/web/product/medium/202111/4e3d051d916a1de1dd591253499e1358.jpg`,
  },
  {
    name: 'HALO20 / HALO20+',
    image: `${BASE}/web/product/medium/20200228/2cc0659e8796fbe7cd9ce0dfca285a74.jpg`,
  },
  {
    name: 'HALO24',
    image: `${BASE}/web/product/medium/201909/55fbcff7bf11149f9bbf0a05f6510908.jpg`,
  },
  {
    name: 'HALO',
    image: `${BASE}/web/product/medium/201909/8d68497fcf3fbe93e70bb95513581d34.jpg`,
  },
  {
    name: 'PC레이더',
    image: `${BASE}/web/product/medium/201909/2b9531cbddf762a5df86168b8925a3e9.jpg`,
  },

  // === 무선/통신장비 ===
  {
    name: 'B921 (CLASS B AIS 송수신기)',
    image: `${BASE}/web/product/medium/202110/6e4f34e48f12501d9b70524e29296724.jpg`,
  },
  {
    name: 'FT-7500 (MF/HF SSB 무선송수신기)',
    image: `${BASE}/web/product/medium/202011/bc6693c615bcdc6a0102b17087ec7f1c.jpg`,
  },
  {
    name: 'GX1800GPS (해상용 VHF 무선송수신기)',
    image: `${BASE}/web/product/medium/20200113/03a475c66c7e8b9ccd6d10d8ffac06d7.jpg`,
  },
  {
    name: 'A200 (CLASS A AIS 송수신기)',
    image: `${BASE}/web/product/medium/202104/d72942ccc9cce6cb1968a71844bc451d.jpg`,
  },
  {
    name: 'CAMINO701 (CLASS A AIS 송수신기)',
    image: `${BASE}/web/product/medium/201909/c3e9630017f799a086c8d237c8ad190b.jpg`,
  },
  {
    name: 'HX40E (해상용 VHF 무선송수신기)',
    image: `${BASE}/web/product/medium/201909/0a82a7caa43da7c077d99d41b61b8e72.jpg`,
  },
  {
    name: 'KS-200B (AIS 수신기)',
    image: `${BASE}/web/product/medium/20200220/706fd7d27e97857f98ff0b14bbd8e9c8.jpg`,
  },
  {
    name: 'KP-708A (GPS플로터 / AIS, B클라스)',
    image: `${BASE}/web/product/medium/20200311/01c5b73ace235603bc2a6639e3f4aca4.jpg`,
  },
  {
    name: 'FT-8200 (GPS EPIRB)',
    image: `${BASE}/web/product/medium/202301/5c1b48a1a64d4b522125fc436c82a03c.jpg`,
  },

  // === 해상용 안테나/헤딩센서 ===
  {
    name: 'V9125',
    image: `${BASE}/web/product/medium/201911/e5dce83c6cc56dd5a452af252ecc9534.jpg`,
  },
  {
    name: 'V9112',
    image: `${BASE}/web/product/medium/20191124/4adebc92572eee4bc633ff6f79a9f1b1.jpg`,
  },
  {
    name: 'V9150',
    image: `${BASE}/web/product/medium/201911/4ae7fe5a3e0af945d90e73d4bf7d7f16.jpg`,
  },
  {
    name: 'VHF안테나',
    image: `${BASE}/web/product/medium/201911/a71d9d06d27af8d3318da1e844819917.jpg`,
  },
  {
    name: 'AIS안테나',
    image: `${BASE}/web/product/medium/201911/c852ee691d7fbce9984e6d4a3e2c31df.jpg`,
  },
  {
    name: 'AM/FM 안테나 (3dB/1.5m)',
    image: `${BASE}/web/product/medium/202401/5ff71a7a7286d024a37f690a480a626c.jpg`,
  },
  {
    name: 'Point-1',
    image: `${BASE}/web/product/medium/201911/70ce0511d9a1e0662ca8f37d36db2f77.jpg`,
  },
  {
    name: '프리시젼-9',
    image: `${BASE}/web/product/medium/201911/83dbcc27d8592f7f461e852a5fe74ec4.jpg`,
  },
  {
    name: 'HF / SSB 안테나 (6dB/4.9m(2단))',
    image: `${BASE}/web/product/medium/202011/1edf174b23ef6e2d9995f664cad0abdc.jpg`,
  },
  {
    name: 'GA660 (BNC/TNC커넥터)',
    image: `${BASE}/web/product/medium/202308/68b14f1304e94980ddb54ce4d916e633.png`,
  },
  {
    name: 'GP180 (수신모듈 내장형)',
    image: `${BASE}/web/product/medium/202308/e0fcbaa596a536db13d8b104bf0a4415.png`,
  },
  {
    name: 'GPS100 (EM-TRAK사, TNC)',
    image: `${BASE}/web/product/medium/202308/22e6f57b782071981758d1fd1f04d8ed.jpg`,
  },

  // === 항해 안전장비 ===
  {
    name: '어비스',
    image: `${BASE}/web/product/medium/202208/f91cf5ff75dc175ebb0018f6998fb5c7.jpg`,
  },
  {
    name: 'EM305PE',
    image: `${BASE}/web/product/medium/202401/bb25246c35218e664a37384fdd391ce9.jpg`,
  },
  {
    name: '나이트비전 K',
    image: `${BASE}/web/product/medium/202503/3bc4a768e5a1a49e9e7fcfdec9dbb496.jpg`,
  },
  {
    name: 'HY-JJ6',
    image: `${BASE}/web/product/medium/201909/617ae89769e2cb054f36442283b2f1c3.jpg`,
  },
  {
    name: '토네이도',
    image: `${BASE}/web/product/medium/202208/0a19053ad48e87f138c756deb7f62279.jpg`,
  },
  {
    name: 'EM230BR',
    image: `${BASE}/web/product/medium/201909/f9fd0bb5817c4b2bcce268b7c4237c0a.jpg`,
  },
  {
    name: '코너스렉스',
    image: `${BASE}/web/product/medium/202305/2eff25beea3a1279bbfcf47dcf2febc0.jpg`,
  },
  {
    name: 'Active-XS DualBand',
    image: `${BASE}/web/product/medium/201909/44116fd2e0c3adb73069e50ee0e8bb32.jpg`,
  },
  {
    name: 'Active-X Band',
    image: `${BASE}/web/product/medium/201909/973fbc019526cdeecfcd30f7fb6e9a8e.jpg`,
  },
  {
    name: '스포티',
    image: `${BASE}/web/product/medium/201909/78edbda72226683d72d82c0b068f021f.jpg`,
  },
  {
    name: '콤파스',
    image: `${BASE}/web/product/medium/202009/0b46fb5b638f68a271a7d3f4e2f82117.jpg`,
  },
  {
    name: 'SM5',
    image: `${BASE}/web/product/medium/201911/a40c1e490db976108a227f121c578f9e.jpg`,
  },
  {
    name: 'GOLIGHT GT 할로겐 시리즈',
    image: `${BASE}/web/product/medium/202309/5f73379310d75a4372a4316c6288115e.jpg`,
  },
  {
    name: 'AM708',
    image: `${BASE}/web/product/medium/202303/e59e5ef882a10f770004753286a8003e.jpg`,
  },
  {
    name: '[판매예정] 팬틸트 드라이브',
    image: `${BASE}/web/product/medium/202601/edb3346bf40689f89de4ba5a520ed8f9.jpg`,
  },
  {
    name: 'GOLIGHT GT LED 시리즈',
    image: `${BASE}/web/product/medium/202309/ee16359eefac54f55b8988f6a5196e80.jpg`,
  },
  {
    name: 'STRYKER LED 시리즈',
    image: `${BASE}/web/product/medium/202309/9f2ac4f101e359052ae912abc8fdbfa2.jpg`,
  },

  // === 선박용 인산철배터리 ===
  {
    name: '카멜 시동용 인산철배터리 24V/200A',
    image: `${BASE}/web/product/medium/202510/937117950505779b2bdc9e1ceeedcd42.jpg`,
  },
  {
    name: '카멜 시동용 인산철배터리 12V/320A',
    image: `${BASE}/web/product/medium/202510/265c3de93ddd1efe853c999c1ea82cdf.jpg`,
  },
  {
    name: '카멜 시동용 인산철배터리 12V/135Ah',
    image: `${BASE}/web/product/medium/202510/6244c2c83845c5a651a6b4261867bd04.jpg`,
  },
  {
    name: '선박용 주행충전기',
    image: `${BASE}/web/product/medium/202410/e5495236ec267cf4501708aa58750fd2.jpg`,
  },
  {
    name: '인산철배터리 충전기',
    image: `${BASE}/web/product/medium/202411/c7fab7958f91c795be84ead50e4ed1f4.jpg`,
  },
  {
    name: '카멜 인산철배터리 12.8V/105Ah',
    image: `${BASE}/web/product/medium/202510/04e7df8274b3a6bb15fd70b12d9c96f6.jpg`,
  },
  {
    name: '카멜 인산철배터리 25.6V/105A',
    image: `${BASE}/web/product/medium/202510/b61429cac41db2fc0cc9176d3a7fb915.jpg`,
  },
  {
    name: '카멜 인산철배터리 12.8V/300A',
    image: `${BASE}/web/product/medium/202510/308c48aa4e49181d3b9da1200ccb4f1a.jpg`,
  },
  {
    name: '카멜 인산철배터리 38.4V/105A',
    image: `${BASE}/web/product/medium/202510/611dc9c286b5e223f7570d24bdd45073.jpg`,
  },

  // === 선박용 전기관련 제품 ===
  {
    name: '와이퍼 블레이드',
    image: `${BASE}/web/product/medium/202207/a07fcaa40521f8b7ca3b2436f97702ff.jpg`,
  },
  {
    name: '혼',
    image: `${BASE}/web/product/medium/202207/2af45dfdb7cec8410f47a527ab6611a7.jpg`,
  },
  {
    name: '배터리 스위치',
    image: `${BASE}/web/product/medium/201911/917db9e0f54180d245fb5a219eec5377.jpg`,
  },
  {
    name: '배터리 분배 단자',
    image: `${BASE}/web/product/medium/201911/5e1ec3a1bf8ddcae0fd67fa028e3284f.jpg`,
  },
  {
    name: '휴즈홀더 / 휴즈',
    image: `${BASE}/web/product/medium/201911/a73109c81284c4cd93f18356f7589453.jpg`,
  },
  {
    name: '판토그래픽 와이퍼 암',
    image: `${BASE}/web/product/medium/202101/ac7b6938a8042d268b35a6ad53a8ce5e.jpg`,
  },
  {
    name: '와이퍼 암',
    image: `${BASE}/web/product/medium/202207/a8c7afc335d6c82383bba8d176d19697.jpg`,
  },

  // === 항해 조타장비 ===
  {
    name: '유압조타팩',
    image: `${BASE}/web/product/medium/202211/95c2e52ffe7b37297bfc84d950ff83b6.jpg`,
    extraImages: [
      `${BASE}/web/product/extra/big/201911/84fcfa788866f3e8f35bb871cc59a8d4.jpg`,
    ],
  },

  // === 자이로 안정기 ===
  {
    name: '자이로 안정기',
    image: `${BASE}/web/product/medium/202511/d09b59f419f3d13fe822426d007b48e2.jpg`,
  },
];

export async function seedProductImages(dataSource: DataSource) {
  const productRepo = dataSource.getRepository(Product);
  const imageRepo = dataSource.getRepository(ProductImage);

  let updatedCount = 0;
  let imageCount = 0;

  for (const data of productImageData) {
    const product = await productRepo.findOne({ where: { name: data.name } });
    if (!product) {
      console.warn(`⚠ 상품 없음: ${data.name}`);
      continue;
    }

    // 메인 이미지 업데이트
    const updates: Partial<Product> = { image: data.image };
    if (data.htmlDescription) {
      updates.htmlDescription = data.htmlDescription.trim();
    }

    await productRepo.update({ id: product.id }, updates);
    updatedCount++;
    console.log(`✓ 상품 이미지 업데이트: ${data.name}`);

    // 메인 이미지를 product_images에도 추가 (order: 0)
    const existingMain = await imageRepo.findOne({
      where: { productId: product.id, order: 0 },
    });
    if (!existingMain) {
      await imageRepo.save(
        imageRepo.create({
          productId: product.id,
          url: data.image,
          order: 0,
          alt: data.name,
        }),
      );
      imageCount++;
    }

    // 추가 이미지 저장
    if (data.extraImages) {
      for (let i = 0; i < data.extraImages.length; i++) {
        const existing = await imageRepo.findOne({
          where: { productId: product.id, url: data.extraImages[i] },
        });
        if (!existing) {
          await imageRepo.save(
            imageRepo.create({
              productId: product.id,
              url: data.extraImages[i],
              order: i + 1,
              alt: `${data.name} ${i + 1}`,
            }),
          );
          imageCount++;
        }
      }
    }
  }

  console.log(`\n📊 상품 이미지 시드 완료: ${updatedCount}개 상품 업데이트, ${imageCount}개 이미지 추가`);
}
