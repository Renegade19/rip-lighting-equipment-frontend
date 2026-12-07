/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface DsLightingAttributeSerializer {
  attributeId?: number;
  attributeName?: string;
}

export interface DsLightingEquipmentAttributeInput {
  attributeName?: string;
  attributeValue?: string;
}

export interface DsLightingEquipmentAttributeSerializer {
  attributeId?: number;
  attributeName?: string;
  /** В ответе пустая строка означает отсутствие значения. */
  attributeValue?: string;
}

export interface DsLightingEquipmentFeedSerializer {
  attributes?: DsLightingEquipmentAttributeSerializer[];
  beamAngleDeg?: number;
  creator?: DsLightingUserSerializer;
  equipmentId?: number;
  equipmentName?: string;
  formedAt?: string;
  imageUrl?: string;
  /** 1 — текущий проектировщик лайкнул светильник, 0 — нет */
  isLikedByCurrentUser?: number;
  likesTotal?: number;
  powerWatt?: number;
  shortDescription?: string;
  videoUrl?: string;
}

export interface DsLightingEquipmentLikesSerializer {
  equipmentId?: number;
  isLikedByCurrentUser?: number;
  likesTotal?: number;
}

export interface DsLightingEquipmentSerializer {
  attributes?: DsLightingEquipmentAttributeSerializer[];
  beamAngleDeg?: number;
  createdAt?: string;
  creatorId?: number;
  equipmentId?: number;
  equipmentName?: string;
  equipmentStatus?: string;
  formedAt?: string;
  imageUrl?: string;
  powerWatt?: number;
  shortDescription?: string;
  videoUrl?: string;
}

export interface DsLightingEquipmentTileSerializer {
  equipmentId?: number;
  equipmentName?: string;
  imageUrl?: string;
  /** 1 — светильник создан текущим проектировщиком, 0 — другим */
  isCreatedByCurrentUser?: number;
  likesTotal?: number;
  powerWatt?: number;
}

export interface DsLightingUserSerializer {
  fullName?: string;
  login?: string;
  userId?: number;
}

export interface DsLoginLightingUserResponseSerializer {
  accessToken?: string;
  /**
   * секунд до истечения токена
   * @example 3600
   */
  expiresIn?: number;
  /** @example "Bearer" */
  tokenType?: string;
  user?: DsLightingUserSerializer;
}

export interface DsLoginLightingUserSerializer {
  /** @example "a.parahnevich" */
  login?: string;
  /** @example "lumicalc-demo" */
  password?: string;
}

export interface DsPublishLightingEquipmentSerializer {
  attributes?: DsLightingEquipmentAttributeInput[];
  beamAngleDeg?: number;
  powerWatt?: number;
  shortDescription?: string;
}

export interface DsRegisterLightingUserSerializer {
  /** @example "Фотонов Н. К." */
  fullName?: string;
  /** @example "n.fotonov" */
  login?: string;
  /** @example "lumicalc-demo" */
  password?: string;
}

export interface DsSetLightingEquipmentAttributesSerializer {
  attributes?: DsLightingEquipmentAttributeInput[];
}

export interface DsSetLightingEquipmentLikeSerializer {
  equipmentLike?: number;
}

export interface DsStatusSerializer {
  description?: string;
  /** @example "error" */
  status?: string;
}

export interface LightingEquipmentListParams {
  /**
   * Нижняя граница мощности, Вт
   * @example 4.5
   */
  minPowerWatt?: number;
  /**
   * Верхняя граница мощности, Вт
   * @example 10
   */
  maxPowerWatt?: number;
}

export interface FeedListParams {
  /** Ид светильника; без него — первый опубликованный */
  equipmentId?: number;
  /** true — следующий после equipmentId */
  next?: boolean;
}

export interface LightingEquipmentDeleteParams {
  /** Ид светильника */
  equipmentId: number;
}

export interface AttributesUpdateParams {
  /** Ид светильника */
  equipmentId: number;
}

export interface LikeCreateParams {
  /** Ид светильника */
  equipmentId: number;
}

export interface PublishUpdateParams {
  /** Ид светильника */
  equipmentId: number;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "http://localhost:3000/api",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title LumiCalc API
 * @version 1.0
 * @baseUrl http://localhost:3000/api
 * @contact Парахневич А.
 *
 * Веб-сервис расчёта освещённости помещения светодиодными лампами.
 * Услуги — модели светильников, пользователи — проектировщики освещения.
 * Гостю доступно только чтение. Методы создателя требуют JWT:
 * выполните вход, нажмите Authorize и введите «Bearer {accessToken}».
 */
export class LightingEquipmentApi<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  lightingEquipment = {
    /**
     * @description Опубликованные светильники с фильтром по диапазону мощности. Доступен гостю. С токеном у каждого светильника заполняется признак isCreatedByCurrentUser.
     *
     * @tags lighting-equipment
     * @name LightingEquipmentList
     * @summary Список светильников
     * @request GET:/lighting-equipment
     */
    lightingEquipmentList: (
      query: LightingEquipmentListParams = {},
      params: RequestParams = {},
    ) =>
      this.request<DsLightingEquipmentTileSerializer[], DsStatusSerializer>({
        path: `/lighting-equipment`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Название и файлы фото и видео. Файлы сохраняются в Minio, светильник создаётся в статусе «черновик», создатель — из токена.
     *
     * @tags lighting-equipment
     * @name LightingEquipmentCreate
     * @summary Добавление светильника
     * @request POST:/lighting-equipment
     * @secure
     */
    lightingEquipmentCreate: (
      data: {
        /** Наименование светильника */
        equipmentName: string;
        /**
         * Изображение: jpeg, png, webp
         * @format binary
         */
        equipmentImage: File;
        /**
         * Видео: mp4, webm
         * @format binary
         */
        equipmentVideo: File;
      },
      params: RequestParams = {},
    ) =>
      this.request<DsLightingEquipmentSerializer, DsStatusSerializer>({
        path: `/lighting-equipment`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.FormData,
        format: "json",
        ...params,
      }),

    /**
     * @description Наименования произвольных атрибутов. Значения находятся в подробном ответе ленты.
     *
     * @tags lighting-equipment
     * @name AttributesList
     * @summary Справочник характеристик светильников
     * @request GET:/lighting-equipment/attributes
     */
    attributesList: (params: RequestParams = {}) =>
      this.request<DsLightingAttributeSerializer[], any>({
        path: `/lighting-equipment/attributes`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * @description Светильник в статусе «черновик», ид не указывается: черновик не более одного.
     *
     * @tags lighting-equipment
     * @name DraftList
     * @summary Черновик текущего проектировщика
     * @request GET:/lighting-equipment/draft
     * @secure
     */
    draftList: (params: RequestParams = {}) =>
      this.request<DsLightingEquipmentSerializer, DsStatusSerializer>({
        path: `/lighting-equipment/draft`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Один метод, оба параметра необязательны. Без параметров — первый опубликованный, ?equipmentId=3 — по ид, ?equipmentId=3&next=true — следующий после указанного. Доступен гостю. С токеном заполняется признак isLikedByCurrentUser. Поле attributes содержит общий справочник с пустыми строками для незаполненных значений модели.
     *
     * @tags lighting-equipment
     * @name FeedList
     * @summary Лента: один светильник
     * @request GET:/lighting-equipment/feed
     */
    feedList: (query: FeedListParams = {}, params: RequestParams = {}) =>
      this.request<DsLightingEquipmentFeedSerializer, DsStatusSerializer>({
        path: `/lighting-equipment/feed`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Логическое удаление своего светильника: статус меняется на «удалён».
     *
     * @tags lighting-equipment
     * @name LightingEquipmentDelete
     * @summary Удаление светильника
     * @request DELETE:/lighting-equipment/{equipment_id}
     * @secure
     */
    lightingEquipmentDelete: (
      { equipmentId }: LightingEquipmentDeleteParams,
      params: RequestParams = {},
    ) =>
      this.request<void, DsStatusSerializer>({
        path: `/lighting-equipment/${equipmentId}`,
        method: "DELETE",
        secure: true,
        ...params,
      }),

    /**
     * @description Полная замена набора у своего черновика или опубликованного светильника; пустой массив удаляет все его значения. Новые имена добавляются в общий справочник. Ответ включает весь справочник, для незаполненных атрибутов значение пустое.
     *
     * @tags lighting-equipment
     * @name AttributesUpdate
     * @summary Заменить характеристики своего светильника
     * @request PUT:/lighting-equipment/{equipment_id}/attributes
     * @secure
     */
    attributesUpdate: (
      { equipmentId }: AttributesUpdateParams,
      request: DsSetLightingEquipmentAttributesSerializer,
      params: RequestParams = {},
    ) =>
      this.request<
        DsLightingEquipmentAttributeSerializer[],
        DsStatusSerializer
      >({
        path: `/lighting-equipment/${equipmentId}/attributes`,
        method: "PUT",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description equipmentLike = 1 ставит лайк от текущего проектировщика, 0 — отменяет.
     *
     * @tags lighting-equipment
     * @name LikeCreate
     * @summary Лайк светильника
     * @request POST:/lighting-equipment/{equipment_id}/like
     * @secure
     */
    likeCreate: (
      { equipmentId }: LikeCreateParams,
      request: DsSetLightingEquipmentLikeSerializer,
      params: RequestParams = {},
    ) =>
      this.request<DsLightingEquipmentLikesSerializer, DsStatusSerializer>({
        path: `/lighting-equipment/${equipmentId}/like`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Черновик → опубликован. Краткое описание и оба поля по теме обязательны, статус и дату формирования проставляет сервер.
     *
     * @tags lighting-equipment
     * @name PublishUpdate
     * @summary Публикация светильника
     * @request PUT:/lighting-equipment/{equipment_id}/publish
     * @secure
     */
    publishUpdate: (
      { equipmentId }: PublishUpdateParams,
      request: DsPublishLightingEquipmentSerializer,
      params: RequestParams = {},
    ) =>
      this.request<DsLightingEquipmentSerializer, DsStatusSerializer>({
        path: `/lighting-equipment/${equipmentId}/publish`,
        method: "PUT",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
}
