export interface Publicacion {
    id:                       string;
    name:                     string;
    description:              string;
    price:                    number;
    priceNote:                null;
    deleted:                  boolean;
    publicationType:          null;
    publisherId:              string;
    publicationDate:          Date;
    endDate:                  null;
    deletedDate:              null;
    hasPersonalDelivery:      boolean;
    hasFreeShippment:         boolean;
    hasPickup:                boolean;
    sales:                    null;
    stock:                    number;
    status:                   number;
    urlPrincipalImage:        string;
    subcategoryId:            string;
    valoration:               null;
    visits:                   number;
    commentsCount:            number;
    weight:                   string;
    shippmentPrice:           null;
    condition:                string;
    promoted:                 null;
    hasInternationalShipping: boolean;
    receiveOffers:            boolean;
    number:                   number;
    currencyId:               number;
    currency:                 Currency;
    subcategory:              Subcategory;
    cartPublications:         any[];
    chats:                    any[];
    complaints:               any[];
    detailPayments:           any[];
    favoritePublications:     any[];
    publicationAttributes:    any[];
    publicationComments:      PublicationComment[];
    publicationImagesImages:  PublicationImageImage[];
    publicationLikes:         any[];
    sells:                    any[];
    category:                 Category;
    publicationImages:        PublicationImage[];
}

export interface Category {
    id:            string;
    name:          string;
    description:   string;
    urlImage:      string;
    iconName:      string;
    index:         number;
    deleted:       boolean;
    attributes:    any[];
    subcategories: Subcategory[];
    page:          null;
    publications:  null;
}

export interface Subcategory {
    id:                string;
    name:              string;
    categoryId:        string;
    subcategoryId:     null;
    urlImage:          string;
    urlSecondaryImage: null;
    index:             number;
    indexMostUsed:     null;
    iconName:          null;
    deleted:           boolean;
    urlInternalImage:  string;
    category:          null;
    publications:      null[];
}

export interface Currency {
    abbreviation: string;
    name:         string;
    deleted:      boolean;
    id:           number;
    movements:    any[];
    payments:     any[];
    publications: null[];
    sells:        any[];
    wallets:      any[];
}

export interface PublicationComment {
    id:                           string;
    fromId:                       string;
    publicationId:                string;
    answeredPublicationCommentId: null;
    dateTime:                     Date;
    comment:                      string;
    deleted:                      boolean;
    from:                         null;
    publication:                  null;
    profileReview:                null;
}

export interface PublicationImage {
    id:                       string;
    deleted:                  boolean;
    urlImage:                 string;
    profileId:                null;
    creationDate:             null;
    identityValidationImages: any[];
    medals:                   any[];
    postImages:               any[];
    profiles:                 any[];
    publicationImages:        PublicationImageImage[];
}

export interface PublicationImageImage {
    id:            string;
    imageId:       string;
    publicationId: string;
    deleted:       boolean;
    number:        number;
    image:         Image | null;
    publication:   null;
}

export interface Image {
    id:                       string;
    deleted:                  boolean;
    urlImage:                 string;
    profileId:                null;
    creationDate:             null;
    identityValidationImages: any[];
    medals:                   any[];
    postImages:               any[];
    profiles:                 any[];
    publicationImages:        null[];
}

export interface Imagen {
    id:                       string;
    deleted:                  boolean;
    urlImage:                 string;
    profileId:                null;
    creationDate:             null;
    identityValidationImages: any[];
    medals:                   any[];
    postImages:               any[];
    profiles:                 any[];
    publicationImages:        PublicationImage[];
}

export interface PublicationImage {
    id:            string;
    imageId:       string;
    publicationId: string;
    deleted:       boolean;
    number:        number;
    image:         null;
    publication:   null;
}

export interface Cuenta {
    Id:                string;
    AccountHolder:     string;
    Alias:             null | string;
    AccountNumber:     string;
    Cbu:               null;
    Active:            boolean;
    UserId:            string;
    BankId:            string;
    IsAdmin:           boolean;
    Bank:              Bank;
    WithdrawalWallets: any[];
}

export interface Bank {
    Id:           string;
    Name:         string;
    Deleted:      boolean;
    BankAccounts: null[];
}

export interface Login {
    token:      string;
    expiration: number;
    isAdmin:    boolean;
    idUser:     string;
    idProfile:  string;
    role:       string;
}

export interface Usuario {
    idUser:    string;
    profileId: string;
    userName:  null;
    fullName:  string;
    phone:     null;
    mail:      string;
    roleId:    number;
    strRole:   string;
    urlImage:  string;
    idWallet:  null;
}

