// One place that guarantees every response matches the contract

export const sendOk = (res, data) => res.status(200).json({ data });

export const sendList = (res, data , meta ) =>
    res.status(200).json({ data, meta });

export const sendCreated = (res, data , location ) => 
    res.status(201).location(location).json({ data });

export const sendNoContent = (res) => res.status(204).send();

export const sendError = (res, status , code, message , details) => {
    const error = { code , message };
    if (details) { error.details = details; }
    return res.status(status).json({ error });
};
