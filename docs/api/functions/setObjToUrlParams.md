[**API 文档**](../index.md)

***

[API 文档](../index.md) / setObjToUrlParams

# Function: setObjToUrlParams()

> **setObjToUrlParams**(`baseUrl`, `obj`): `string`

Defined in: index.ts:26

Add the object as a parameter to the URL

## Parameters

### baseUrl

`string`

url

### obj

`any`

## Returns

`string`

eg:
 let obj = {a: '3', b: '4'}
 setObjToUrlParams('www.baidu.com', obj)
 ==>www.baidu.com?a=3&b=4
